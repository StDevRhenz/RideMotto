import { Socket } from "socket.io";
import { SocketUser, UserRegisterData } from "../socket.interface";
import { saveSocketSession, removeSocketSession } from "../repository/socketSession.repository";
import { logSocketEvent } from "../repository/socketEvent.repository";
import { activeJobService } from "./activejob.service";
import { getTrackingByMechanicId, getActiveTrackingByCustomerId } from "../repository/tracking.repository";
import { findUserById } from "../../auth/repository/user.repository";

// In-memory storage — keyed by socketId
const activeUsers = new Map<string, SocketUser>();

// ✅ Secondary lookup — keyed by userId for quick duplicate detection
const userIdToSocketId = new Map<string, string>();

export const connectionService = {
  async registerUser(socket: Socket, data: UserRegisterData): Promise<SocketUser> {
    const userId = data.userId.toString();

    // ✅ Detect duplicate session — remove old socket entry if exists
    const existingSocketId = userIdToSocketId.get(userId);
    if (existingSocketId && existingSocketId !== socket.id) {
      console.log(`Duplicate session for user ${userId} — removing old socket: ${existingSocketId}`);
      activeUsers.delete(existingSocketId);
      await removeSocketSession(existingSocketId);
    }

    const user: SocketUser = {
      userId,
      role: data.role,
      socketId: socket.id,
      connectedAt: new Date(),
    };

    activeUsers.set(socket.id, user);
    userIdToSocketId.set(userId, socket.id);

    await saveSocketSession(user);
    await logSocketEvent(socket.id, Number(data.userId), "user_register", data);

    console.log(`${data.role.toUpperCase()} registered: ${userId}`);

    // ✅ Check DB for active job — restore session if found
    await this.handleRejoin(socket, userId, data.role);

    return user;
  },

  async handleRejoin(socket: Socket, userId: string, role: string): Promise<void> {
    try {
      if (role === "mechanic") {
        // ✅ Query DB — getTrackingByMechanicId already filters 'en route' | 'arrived'
        const tracking = await getTrackingByMechanicId(Number(userId));

        if (!tracking) return; // Walang active job — normal login lang

        console.log(`Mechanic ${userId} has active job — tracking_id: ${tracking.tracking_id}`);

        // Update in-memory activeJob kung wala pa
        const existingJob = activeJobService.getJobByMechanic(userId);
        if (!existingJob) {
          activeJobService.setJob({
            customerId: tracking.customer_id.toString(),
            mechanicId: userId,
            trackingId: tracking.tracking_id,
            mechanicSocketId: socket.id,
            customerSocketId: "", // Hindi pa nalalaman — baka naka-disconnect pa rin customer
            startedAt: tracking.created_at,
          });
        } else {
          activeJobService.updateMechanicSocket(userId, socket.id);
        }

        // ✅ Re-emit rejoin_session sa mechanic — i-restore ang UI
        socket.emit("rejoin_session", {
          role: "mechanic",
          activeJob: {
            customerId: tracking.customer_id.toString(),
            trackingId: tracking.tracking_id,
            status: tracking.status,
            customerLat: tracking.customer_lat,
            customerLng: tracking.customer_long,
            problemDescription: tracking.problem_description,
            problemType: tracking.problem_type,
            vehicleType: tracking.vehicle_type,
            vehicleUnit: tracking.vehicle_unit,
            problemImageUrl: tracking.problem_image_url || null,
          },
        });

        // ✅ Notify customer if online
        const customerSocketId = userIdToSocketId.get(tracking.customer_id.toString());
        if (customerSocketId) {
          socket.to(customerSocketId).emit("mechanic_reconnected", {
            mechanicId: userId,
          });
        }
      }

      if (role === "customer") {
        // ✅ Query DB — get active tracking for this customer
        const tracking = await getActiveTrackingByCustomerId(Number(userId));

        if (!tracking || !tracking.mechanic_id) return; // Walang active job

        console.log(`Customer ${userId} has active job — tracking_id: ${tracking.tracking_id}`);

        // Update in-memory activeJob
        const existingJob = activeJobService.getJobByCustomer(userId);
        if (existingJob) {
          activeJobService.updateCustomerSocket(userId, socket.id);
        }

        // ✅ Use findUserById from user.repository — no duplicate query needed
        const mechanicInfo = await findUserById(Number(tracking.mechanic_id));

        // ✅ Re-emit rejoin_session sa customer — i-restore ang UI
        socket.emit("rejoin_session", {
          role: "customer",
          assignedMechanic: {
            mechanicId: tracking.mechanic_id.toString(),
            mechanicName: mechanicInfo
              ? `${mechanicInfo.firstname || ""} ${mechanicInfo.lastname || ""}`.trim()
              : "Mechanic",
            shopName: "RideMotto Shop",
            phone: mechanicInfo?.phone || "N/A",
            trackingId: tracking.tracking_id,
          },
          trackingStatus: tracking.status, // 'en route' or 'arrived'
        });

        // ✅ Notify mechanic if online
        const mechanicSocketId = userIdToSocketId.get(tracking.mechanic_id.toString());
        if (mechanicSocketId) {
          socket.to(mechanicSocketId).emit("customer_reconnected", {
            customerId: userId,
          });
        }
      }
    } catch (error) {
      console.error("Error handling rejoin:", error);
      // Non-fatal — hindi mag-crash ang app kahit mag-fail ang rejoin
    }
  },

  async unregisterUser(socketId: string): Promise<void> {
    const user = activeUsers.get(socketId);

    if (user) {
      activeUsers.delete(socketId);
      userIdToSocketId.delete(user.userId);
      await removeSocketSession(socketId);
      await logSocketEvent(socketId, Number(user.userId), "user_disconnect", {});
      console.log(`${user.role.toUpperCase()} disconnected: ${user.userId}`);
    }
  },

  getUserBySocketId(socketId: string): SocketUser | undefined {
    return activeUsers.get(socketId);
  },

  getUserByUserId(userId: string): SocketUser | undefined {
    const socketId = userIdToSocketId.get(userId);
    if (!socketId) return undefined;
    return activeUsers.get(socketId);
  },

  getActiveUsers(): Map<string, SocketUser> {
    return activeUsers;
  },
};
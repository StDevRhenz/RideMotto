import { MechanicAcceptData, MechanicInfo, SocketResponse } from "../socket.interface";
import { logSocketEvent } from "../repository/socketEvent.repository";
import { customerRequestService } from "./customerRequest.service";
import { activeJobService } from "./activejob.service"; // ✅ correct case
import { connectionService } from "./connection.service";
import { getTrackingByCustomerId, updateTrackingStatus, createRescuePayment } from "../repository/tracking.repository";
import { findUserById } from "../../auth/repository/user.repository"; // ✅ no duplicate query

export const mechanicAcceptService = {
  async processAcceptance(
    socketId: string,
    data: MechanicAcceptData
  ): Promise<SocketResponse<MechanicInfo>> {
    try {
      if (!data.customerId || !data.mechanicId) {
        return { success: false, message: "Customer ID and Mechanic ID are required" };
      }

      console.log(`Mechanic ${data.mechanicId} accepted job for customer ${data.customerId}`);

      // ✅ findUserById from user.repository — no duplicate getMechanicInfo query
      const mechanicInfo = await findUserById(Number(data.mechanicId));
      if (!mechanicInfo) {
        return { success: false, message: "Mechanic not found" };
      }

      const tracking = await getTrackingByCustomerId(Number(data.customerId));

      if (tracking) {
        const updatedTracking = await updateTrackingStatus(
          tracking.tracking_id,
          "en route",
          Number(data.mechanicId)
        );

        if (updatedTracking) {
          await createRescuePayment(
            tracking.tracking_id,
            Number(data.customerId),
            Number(data.mechanicId),
            0
          );
          console.log(`Rescue payment created for tracking_id: ${tracking.tracking_id}`);
        }
      }

      // Get socket IDs for both mechanic and customer
      const mechanicUser = connectionService.getUserByUserId(data.mechanicId.toString());
      const customerUser = connectionService.getUserByUserId(data.customerId.toString());

      // Store active job — used for session restore on reconnect
      activeJobService.setJob({
        customerId: data.customerId.toString(),
        mechanicId: data.mechanicId.toString(),
        trackingId: tracking?.tracking_id || null,
        mechanicSocketId: mechanicUser?.socketId || socketId,
        customerSocketId: customerUser?.socketId || "",
        startedAt: new Date(),
      });

      customerRequestService.removeRequest(data.customerId);
      await logSocketEvent(socketId, Number(data.mechanicId), "accept_job", data);

      const responseData: MechanicInfo = {
        mechanicId: data.mechanicId,
        mechanicName:
          data.mechanicName ||
          `${mechanicInfo.firstname || ""} ${mechanicInfo.lastname || ""}`.trim() ||
          "Mechanic",
        shopName: "RideMotto Shop",
        phone: mechanicInfo.phone || "N/A",
        trackingId: tracking?.tracking_id,
      };

      return { success: true, message: "Job accepted successfully", data: responseData };
    } catch (error: any) {
      return { success: false, message: error.message || "Failed to accept job", error: error.message };
    }
  },
};
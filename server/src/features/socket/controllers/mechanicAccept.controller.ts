import { Socket, Server as SocketIOServer } from "socket.io";
import { MechanicAcceptData } from "../socket.interface";
import { mechanicAcceptService } from "../services/mechanicAccept.service";

export const handleMechanicAccept = async (
  socket: Socket,
  io: SocketIOServer,
  data: MechanicAcceptData
) => {
  try {
    const result = await mechanicAcceptService.processAcceptance(socket.id, data);

    if (result.success && result.data) {
      // Send acceptance to CUSTOMER
      io.emit("mechanic_accepted", {
        customerId: data.customerId,
        mechanicId: result.data.mechanicId,
        mechanicName: result.data.mechanicName,
        shopName: result.data.shopName,
        phone: result.data.phone,
        trackingId: result.data.trackingId,
      });

      // Also emit status update (en route)
      io.emit("tracking_status_update", {
        customerId: data.customerId,
        mechanicId: data.mechanicId,
        status: "en route",
      });
    } else {
      socket.emit("error", { 
        message: result.message || "Failed to accept job" 
      });
    }
  } catch (error: any) {
    console.error("Error handling mechanic accept:", error);
    socket.emit("error", { message: "Internal server error" });
  }
};


import { Socket, Server as SocketIOServer } from "socket.io";
import { UpdateStatusData } from "../socket.interface";
import { statusUpdateService } from "../services/statusUpdate.service";

export const handleStatusUpdate = async (
  socket: Socket,
  io: SocketIOServer,
  data: UpdateStatusData
) => {
  try {
    const result = await statusUpdateService.updateStatus(socket.id, data);

    if (result.success && result.data) {
      // Broadcast status update to customer
      io.emit("tracking_status_update", {
        customerId: data.customerId,
        mechanicId: data.mechanicId,
        status: data.status,
        tracking: result.data,
      });
      console.log(`📡 Broadcasted status update: ${data.status}`);
    } else {
      socket.emit("error", { 
        message: result.message || "Failed to update status" 
      });
    }
  } catch (error: any) {
    console.error("Error handling status update:", error);
    socket.emit("error", { message: "Internal server error" });
  }
};


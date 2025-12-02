import { Socket, Server as SocketIOServer } from "socket.io";
import { CancelRequestData } from "../socket.interface";
import { cancelRequestService } from "../services/cancelRequest.service";

export const handleCancelRequest = async (
  socket: Socket,
  io: SocketIOServer,
  data: CancelRequestData
) => {
  try {
    const result = await cancelRequestService.processCancellation(socket.id, data);

    if (result.success) {
      // Broadcast cancellation
      io.emit("customer_cancelled", {
        customerId: data.customer_id.toString(),
      });
    } else {
      socket.emit("error", { 
        message: result.message || "Failed to cancel request" 
      });
    }
  } catch (error: any) {
    console.error("Error handling cancel request:", error);
    socket.emit("error", { message: "Internal server error" });
  }
};


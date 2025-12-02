import { Socket, Server as SocketIOServer } from "socket.io";
import { CustomerRequestData } from "../socket.interface";
import { customerRequestService } from "../services/customerRequest.service";

export const handleCustomerRequest = async (
  socket: Socket,
  io: SocketIOServer,
  data: CustomerRequestData
) => {
  try {
    const result = await customerRequestService.processRequest(socket.id, data);

    if (result.success && result.data) {
      // Broadcast to all mechanics
      io.emit("new_customer_request", result.data);
      console.log(`📡 Broadcasted request to mechanics`);
    } else {
      socket.emit("error", { 
        message: result.message || "Failed to process request" 
      });
    }
  } catch (error: any) {
    console.error("Error handling customer request:", error);
    socket.emit("error", { message: "Internal server error" });
  }
};


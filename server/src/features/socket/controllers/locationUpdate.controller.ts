import { Socket, Server as SocketIOServer } from "socket.io";
import { LocationUpdateData } from "../socket.interface";
import { locationUpdateService } from "../services/locationUpdate.service";

export const handleLocationUpdate = async (
  socket: Socket,
  io: SocketIOServer,
  data: LocationUpdateData
) => {
  try {
    const result = await locationUpdateService.processLocationUpdate(socket.id, data);

    if (result.success) {
      if (data.role === "customer") {
        // Broadcast to all mechanics
        io.emit("customer_location_update", {
          customerId: data.customerId,
          lat: data.lat,
          lng: data.lng,
        });
      } else if (data.role === "mechanic") {
        // Broadcast to customer
        io.emit("mechanic_location_update", {
          mechanicId: data.mechanicId,
          lat: data.lat,
          lng: data.lng,
        });
      }
    } else {
      socket.emit("error", { 
        message: result.message || "Failed to update location" 
      });
    }
  } catch (error: any) {
    console.error("Error handling location update:", error);
    socket.emit("error", { message: "Internal server error" });
  }
};


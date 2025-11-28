import { LocationUpdateData, SocketResponse } from "../socket.interface";
import { logSocketEvent } from "../repository/socketEvent.repository";
import { connectionService } from "./connection.service";
import { getTrackingByCustomerId, getTrackingByMechanicId, updateTrackingLocation } from "../repository/tracking.repository";

export const locationUpdateService = {
  async processLocationUpdate(
    socketId: string,
    data: LocationUpdateData
  ): Promise<SocketResponse> {
    try {
      // Validate data
      if (!data.lat || !data.lng || !data.role) {
        return {
          success: false,
          message: "Latitude, longitude, and role are required",
        };
      }

      // Update user location in memory
      const user = connectionService.getUserBySocketId(socketId);
      if (user) {
        user.lat = data.lat;
        user.lng = data.lng;
      }

      // Update tracking table with location
      if (data.role === "customer" && data.customerId) {
        const tracking = await getTrackingByCustomerId(Number(data.customerId));
        if (tracking) {
          await updateTrackingLocation(
            tracking.tracking_id,
            undefined, // mechanic_lat
            undefined, // mechanic_long
            data.lat,
            data.lng
          );
        }
      } else if (data.role === "mechanic" && data.mechanicId) {
        // Find tracking by mechanic_id (active tracking)
        const tracking = await getTrackingByMechanicId(Number(data.mechanicId));
        if (tracking) {
          await updateTrackingLocation(
            tracking.tracking_id,
            data.lat,
            data.lng,
            undefined, // customer_lat
            undefined  // customer_long
          );
        }
      }

      // Log event
      const userId = data.role === "customer" 
        ? Number(data.customerId) 
        : Number(data.mechanicId);
      
      await logSocketEvent(socketId, userId || null, "send_location", data);

      if (data.role === "customer") {
        console.log(`📍 Customer location: ${data.lat}, ${data.lng}`);
      } else if (data.role === "mechanic") {
        console.log(`📍 Mechanic location: ${data.lat}, ${data.lng}`);
      }

      return {
        success: true,
        message: "Location updated successfully",
      };
    } catch (error: any) {
      return {
        success: false,
        message: error.message || "Failed to update location",
        error: error.message,
      };
    }
  },
};


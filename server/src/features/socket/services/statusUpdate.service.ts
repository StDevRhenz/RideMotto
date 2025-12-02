import { UpdateStatusData, SocketResponse } from "../socket.interface";
import { logSocketEvent } from "../repository/socketEvent.repository";
import { getTrackingByCustomerId, updateTrackingStatus } from "../repository/tracking.repository";

export const statusUpdateService = {
  async updateStatus(
    socketId: string,
    data: UpdateStatusData
  ): Promise<SocketResponse> {
    try {
      // Validate data
      if (!data.customerId || !data.mechanicId || !data.status) {
        return {
          success: false,
          message: "Customer ID, Mechanic ID, and Status are required",
        };
      }

      // Validate status value
      const validStatuses = ["requesting", "en route", "arrived", "completed"];
      if (!validStatuses.includes(data.status)) {
        return {
          success: false,
          message: `Invalid status. Must be one of: ${validStatuses.join(", ")}`,
        };
      }

      // Get tracking record
      let tracking;
      if (data.trackingId) {
        // Use provided tracking_id
        const { getTrackingById } = await import("../repository/tracking.repository");
        tracking = await getTrackingById(data.trackingId);
      } else {
        // Find by customer_id
        tracking = await getTrackingByCustomerId(Number(data.customerId));
      }

      if (!tracking) {
        return {
          success: false,
          message: "Tracking record not found",
        };
      }

      // Update status
      const updatedTracking = await updateTrackingStatus(
        tracking.tracking_id,
        data.status,
        Number(data.mechanicId)
      );

      if (!updatedTracking) {
        return {
          success: false,
          message: "Failed to update tracking status",
        };
      }

      console.log(`📊 Status updated to '${data.status}' for tracking_id: ${tracking.tracking_id}`);

      // Log event
      await logSocketEvent(socketId, Number(data.mechanicId), "update_status", data);

      return {
        success: true,
        message: `Status updated to '${data.status}' successfully`,
        data: updatedTracking,
      };
    } catch (error: any) {
      return {
        success: false,
        message: error.message || "Failed to update status",
        error: error.message,
      };
    }
  },
};


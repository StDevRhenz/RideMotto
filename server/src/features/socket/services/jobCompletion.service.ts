import { FinishJobData, SocketResponse } from "../socket.interface";
import { logSocketEvent } from "../repository/socketEvent.repository";
import { getTrackingByCustomerId, updateTrackingStatus } from "../repository/tracking.repository";

export const jobCompletionService = {
  async processCompletion(
    socketId: string,
    data: FinishJobData
  ): Promise<SocketResponse> {
    try {
      // Validate data
      if (!data.customerId || !data.mechanicId) {
        return {
          success: false,
          message: "Customer ID and Mechanic ID are required",
        };
      }

      console.log(`✅ Mechanic ${data.mechanicId} finished job for customer ${data.customerId}`);

      // Get tracking record and update status to "completed"
      const tracking = await getTrackingByCustomerId(Number(data.customerId));
      
      if (tracking) {
        await updateTrackingStatus(tracking.tracking_id, "completed");
        console.log(`✅ Tracking status updated to 'completed' for tracking_id: ${tracking.tracking_id}`);
      }

      // Log event
      await logSocketEvent(socketId, Number(data.mechanicId), "finish_job", data);

      return {
        success: true,
        message: "Job completed successfully",
      };
    } catch (error: any) {
      return {
        success: false,
        message: error.message || "Failed to complete job",
        error: error.message,
      };
    }
  },
};


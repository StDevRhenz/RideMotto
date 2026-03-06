import { FinishJobData, SocketResponse } from "../socket.interface";
import { logSocketEvent } from "../repository/socketEvent.repository";
import { createRescuePayment, getTrackingByCustomerId, updateRescuePayment, updateTrackingStatus } from "../repository/tracking.repository";

export const jobCompletionService = {
  async processCompletion(
    socketId: string,
    data: FinishJobData
  ): Promise<SocketResponse> {
    try {
      if (!data.customerId || !data.mechanicId) {
        return {
          success: false,
          message: "Customer ID and Mechanic ID are required",
        };
      }

      // ✅ Gamitin trackingId kung available, otherwise fetch from DB
      const tracking = data.trackingId
        ? { tracking_id: Number(data.trackingId) }
        : await getTrackingByCustomerId(Number(data.customerId));

      if (tracking) {
        await updateTrackingStatus(tracking.tracking_id, "Completed");

        await updateRescuePayment({
          tracking_id: tracking.tracking_id,
          rescue_fee: parseFloat(data.rescueFee) || 0,
          payment_method: data.paymentMethod || 'cash',
          payment_status: data.paymentStatus || 'unpaid',
        });

        console.log(`✅ Job completed for tracking_id: ${tracking.tracking_id}`);
      }

      await logSocketEvent(socketId, Number(data.mechanicId), "finish_job", data);

      return { success: true, message: "Job completed successfully" };
    } catch (error: any) {
      return {
        success: false,
        message: error.message || "Failed to complete job",
        error: error.message,
      };
    }
  },
};


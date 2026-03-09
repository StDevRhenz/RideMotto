import { FinishJobData, SocketResponse } from "../socket.interface";
import { logSocketEvent } from "../repository/socketEvent.repository";
import { createRescuePayment, getTrackingByCustomerId, updateRescuePayment, updateTrackingStatus, getTrackingById } from "../repository/tracking.repository";
import { activeJobService } from "./activejob.service";

// Haversine formula
const computeRescueFee = (
  lat1: number, lng1: number,
  lat2: number, lng2: number
): number => {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const distanceKm = R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(50 + (distanceKm * 20));
};

export const jobCompletionService = {
  async processCompletion(
    socketId: string,
    data: FinishJobData
  ): Promise<SocketResponse> {
    try {
      if (!data.customerId || !data.mechanicId) {
        return { success: false, message: "Customer ID and Mechanic ID are required" };
      }

      const tracking = data.trackingId
        ? await getTrackingById(Number(data.trackingId))      // ✅ full row — need customer_lat/long
        : await getTrackingByCustomerId(Number(data.customerId));

      let rescueFee = 0;

      if (tracking) {
        // Auto-compute rescue fee
        if (data.mechanicLat && data.mechanicLng && tracking.customer_lat && tracking.customer_long) {
          rescueFee = computeRescueFee(
            data.mechanicLat, data.mechanicLng,
            Number(tracking.customer_lat), Number(tracking.customer_long)
          );
        }

        await updateTrackingStatus(tracking.tracking_id, "Completed");

        await updateRescuePayment({
          tracking_id: tracking.tracking_id,
          rescue_fee: rescueFee,
          service_fee: parseFloat(data.serviceFee) || 0,
          payment_method: data.paymentMethod || 'cash',
          payment_status: data.paymentStatus || 'unpaid',
        });
        activeJobService.removeJob(data.customerId.toString());
        console.log(` Job completed — rescue_fee: ₱${rescueFee}, service_fee: ₱${data.serviceFee}`);
      }

      await logSocketEvent(socketId, Number(data.mechanicId), "finish_job", data);

      return {
        success: true,
        message: "Job completed successfully",
        data: { rescue_fee: rescueFee, service_fee: parseFloat(data.serviceFee) || 0 } // ✅ ibalik sa frontend
      };
    } catch (error: any) {
      return { success: false, message: error.message || "Failed to complete job", error: error.message };
    }
  },
};

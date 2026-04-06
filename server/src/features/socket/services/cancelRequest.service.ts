import { CancelRequestData, SocketResponse } from "../socket.interface";
import { logSocketEvent } from "../repository/socketEvent.repository";
import { customerRequestService } from "./customerRequest.service";
import { activeJobService } from "./activejob.service";
import { cancelLatestRequestingTracking } from "../repository/tracking.repository";

export const cancelRequestService = {
  async processCancellation(
    socketId: string,
    data: CancelRequestData
  ): Promise<SocketResponse> {
    try {
      // Validate data
      if (!data.customer_id) {
        return {
          success: false,
          message: "Customer ID is required",
        };
      }

      console.log(`❌ Customer ${data.customer_id} cancelled request`);

      // ✅ Update DB tracking status so admin won't still see it as 'requesting'
      await cancelLatestRequestingTracking(Number(data.customer_id), data.tracking_id ?? null);

      // Remove request
      customerRequestService.removeRequest(data.customer_id.toString());
      activeJobService.removeJob(data.customer_id.toString());
      console.log(`Request for customer ${data.customer_id} removed from active jobs`);
      // Log event
      await logSocketEvent(socketId, Number(data.customer_id), "cancel_request", data);

      return {
        success: true,
        message: "Request cancelled successfully",
      };
    } catch (error: any) {
      return {
        success: false,
        message: error.message || "Failed to cancel request",
        error: error.message,
      };
    }
  },
};


import { CustomerRequestData, CustomerRequestBroadcast, SocketResponse } from "../socket.interface";
import { logSocketEvent } from "../repository/socketEvent.repository";

// In-memory storage for customer requests
const customerRequests = new Map<string, {
  customerId: string;
  lat: number;
  lng: number;
  problem: string;
  problemType?: string | null;  // ✅
  vehicleType?: string | null;  // ✅
  vehicleUnit?: string | null;  // ✅
  problemImageUrl?: string | null;  // ✅
  customerName?: string | null;     // ✅
  distance?: number;
}>();

export const customerRequestService = {
  async processRequest(
    socketId: string,
    data: CustomerRequestData
  ): Promise<SocketResponse<CustomerRequestBroadcast>> {
    try {
      if (!data.customer_id || !data.customer_lat || !data.customer_long) {
        return { success: false, message: "Customer ID and location are required" };
      }

      console.log(`🆕 New customer request from ${data.customer_id}`);

      // ✅ Memory store lang — walang DB insert na
      customerRequests.set(data.customer_id.toString(), {
        customerId: data.customer_id.toString(),
        lat: data.customer_lat,
        lng: data.customer_long,
        problem: data.problem_description || "Need roadside assistance",
        problemType: data.problem_type || null,
        vehicleType: data.vehicle_type || null,
        vehicleUnit: data.vehicle_unit || null,
        problemImageUrl: data.problem_image_url || null,  // ✅
        customerName: data.customer_name || null,         // ✅
        distance: 0,
      });

      await logSocketEvent(socketId, data.customer_id, "customer_request", data);

      const broadcastData: CustomerRequestBroadcast = {
        customerId: data.customer_id.toString(),
        lat: data.customer_lat,
        lng: data.customer_long,
        problem: data.problem_description || "Need roadside assistance",
        problemType: data.problem_type || null,
        vehicleType: data.vehicle_type || null,
        vehicleUnit: data.vehicle_unit || null,
        problemImageUrl: data.problem_image_url || null,  // ✅
        customerName: data.customer_name || null,         // ✅
        tracking_id: data.tracking_id || null,
        distance: 0,
      };

      return { success: true, message: "Request processed successfully", data: broadcastData };
    } catch (error: any) {
      return { success: false, message: error.message || "Failed to process request", error: error.message };
    }
  },

  removeRequest(customerId: string): void {
    customerRequests.delete(customerId.toString());
  },

  getRequest(customerId: string) {
    return customerRequests.get(customerId.toString());
  },

  getAllRequests() {
    return Array.from(customerRequests.values());
  },
};
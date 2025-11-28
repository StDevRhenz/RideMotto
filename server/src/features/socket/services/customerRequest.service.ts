import { CustomerRequestData, CustomerRequestBroadcast, SocketResponse } from "../socket.interface";
import { requestAssistanceToDb } from "../../tracking/repository/appointment.repository";
import { logSocketEvent } from "../repository/socketEvent.repository";
import { connectionService } from "./connection.service";

// In-memory storage for customer requests
const customerRequests = new Map<string, {
  customerId: string;
  lat: number;
  lng: number;
  problem: string;
  distance?: number;
}>();

export const customerRequestService = {
  async processRequest(
    socketId: string,
    data: CustomerRequestData
  ): Promise<SocketResponse<CustomerRequestBroadcast>> {
    try {
      // Validate data
      if (!data.customer_id || !data.customer_lat || !data.customer_long) {
        return {
          success: false,
          message: "Customer ID and location are required",
        };
      }

      console.log(`🆕 New customer request from ${data.customer_id}`);

      // Save to database (tracking table)
      try {
        await requestAssistanceToDb({
          customer_id: data.customer_id,
          customer_lat: data.customer_lat,
          customer_long: data.customer_long,
          problem_description: data.problem_description || "Need roadside assistance",
        });
      } catch (dbError) {
        console.error("Database error:", dbError);
        // Continue even if DB fails (graceful degradation)
      }

      // Store request in memory
      const requestData = {
        customerId: data.customer_id.toString(),
        lat: data.customer_lat,
        lng: data.customer_long,
        problem: data.problem_description || "Need roadside assistance",
        distance: 0, // Can calculate distance here if needed
      };

      customerRequests.set(data.customer_id.toString(), requestData);

      // Log event
      await logSocketEvent(socketId, data.customer_id, "customer_request", data);

      // Prepare broadcast data
      const broadcastData: CustomerRequestBroadcast = {
        customerId: data.customer_id.toString(),
        lat: data.customer_lat,
        lng: data.customer_long,
        problem: data.problem_description || "Need roadside assistance",
        distance: 0,
      };

      return {
        success: true,
        message: "Request processed successfully",
        data: broadcastData,
      };
    } catch (error: any) {
      return {
        success: false,
        message: error.message || "Failed to process request",
        error: error.message,
      };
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


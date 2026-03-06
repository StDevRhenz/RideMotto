import { MechanicAcceptData, MechanicInfo, SocketResponse } from "../socket.interface";
import { pool } from "../../../config/db";
import { logSocketEvent } from "../repository/socketEvent.repository";
import { customerRequestService } from "./customerRequest.service";
import { getTrackingByCustomerId, updateTrackingStatus, createRescuePayment } from "../repository/tracking.repository";

export const mechanicAcceptService = {
  async processAcceptance(
    socketId: string,
    data: MechanicAcceptData
  ): Promise<SocketResponse<MechanicInfo>> {
    try {
      // Validate data
      if (!data.customerId || !data.mechanicId) {
        return {
          success: false,
          message: "Customer ID and Mechanic ID are required",
        };
      }

      console.log(`✅ Mechanic ${data.mechanicId} accepted job for customer ${data.customerId}`);

      // Get mechanic info from database (no more hardcoded values!)
      const mechanicInfo = await this.getMechanicInfo(Number(data.mechanicId));

      if (!mechanicInfo) {
        return {
          success: false,
          message: "Mechanic not found",
        };
      }

      // Get tracking record
      const tracking = await getTrackingByCustomerId(Number(data.customerId));
      
      if (tracking) {
        // Update status to "en route"
        const updatedTracking = await updateTrackingStatus(
          tracking.tracking_id,
          "en route",
          Number(data.mechanicId)
        );

        // Create rescue payment when status becomes "en route"
        if (updatedTracking) {
          await createRescuePayment(
            tracking.tracking_id,
            Number(data.customerId),
            Number(data.mechanicId),
            0 // Default fee, can be updated later
          );
          console.log(`💰 Rescue payment created for tracking_id: ${tracking.tracking_id}`);
        }
      }

      // Remove request from list
      customerRequestService.removeRequest(data.customerId);

      // Log event
      await logSocketEvent(socketId, Number(data.mechanicId), "accept_job", data);

      const responseData: MechanicInfo = {
        mechanicId: data.mechanicId,
        mechanicName: data.mechanicName || `${mechanicInfo.firstname || ""} ${mechanicInfo.lastname || ""}`.trim() || "Mechanic",
        shopName: "RideMotto Shop", // TODO: Add shop_name column to mechanics_users table
        phone: mechanicInfo.phone || "N/A",
        trackingId: tracking.tracking_id,
      };

      return {
        success: true,
        message: "Job accepted successfully",
        data: responseData,
      };
    } catch (error: any) {
      return {
        success: false,
        message: error.message || "Failed to accept job",
        error: error.message,
      };
    }
  },

  async getMechanicInfo(mechanicId: number): Promise<any | null> {
    try {
      // Get mechanic info from users table
      // Note: shop_name column doesn't exist in mechanics_users table yet
      // You can add it later or use a default value
      const query = `
        SELECT 
          u.user_id,
          u.firstname,
          u.lastname,
          u.phone,
          mu.specialty
        FROM users u
        LEFT JOIN mechanics_users mu ON u.user_id = mu.user_id
        WHERE u.user_id = $1 AND u.role = 'mechanic'
      `;

      const result = await pool.query(query, [mechanicId]);
      return result.rows[0] || null;
    } catch (error) {
      console.error("Error fetching mechanic info:", error);
      return null;
    }
  },
};


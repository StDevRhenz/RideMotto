import { AssistanceRequest, AssistanceResponse } from "../tracking.interface";
import { requestAssistanceToDb } from "../repository/appointment.repository";

export const requestAssistanceService = async (data: AssistanceRequest): Promise<AssistanceResponse> => {
  // Validation Required sa frontend dapat may laman to
  if (!data.customer_id || !data.customer_lat || !data.customer_long) {
    return {
      success: false,
      message: "Customer ID and location (lat/long) are required"
    };
  }

  try {
    // Insert tracking row
    const tracking = await requestAssistanceToDb(data);

    // Assign mechanic (logic)
    // Here you could select nearest or first available mechanic
    // For now, assume requestAssistanceToDb already returns assigned mechanic

return {
  success: true,
  message: "Assistance requested successfully",
  tracking: {
    tracking_id: tracking.tracking_id,
    customer_id: tracking.customer_id,
    customer_lat: tracking.customer_lat,
    customer_long: tracking.customer_long,
    mechanic_id: tracking.mechanic_id ?? null,
    status: tracking.status,
    problem_description: tracking.problem_description ?? "",
    problem_type: tracking.problem_type ?? null,       // ✅
    vehicle_type: tracking.vehicle_type ?? null,       // ✅
    vehicle_unit: tracking.vehicle_unit ?? null,       // ✅
    problem_image_url: tracking.problem_image_url ?? null, // ✅
    created_at: tracking.created_at,
    updated_at: tracking.updated_at,
  }
};
  } catch (error: any) {
    return {
      success: false,
      message: error.message || "Failed to request assistance"
    };
  }
};

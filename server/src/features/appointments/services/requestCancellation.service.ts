import { requestCancellationRepository } from "../repository/appointment.repository";
import { IRequestCancellationRequest, IRequestCancellationResponse } from "../appointment.interface";

export const requestCancellationService = async (appointment: IRequestCancellationRequest): Promise<IRequestCancellationResponse> => {
  try {
    if (!appointment.customer_id || !appointment.appointment_id) {
      return { error: "Missing required fields" };
    }

    const result = await requestCancellationRepository(appointment);

    if (result.error) {
      return { error: result.error };
    }

    return { 
      message: "Cancellation request submitted, waiting for confirmation" 
    };
  } catch {
    return { 
      error: "Error processing cancellation request" 
    };
  }
};

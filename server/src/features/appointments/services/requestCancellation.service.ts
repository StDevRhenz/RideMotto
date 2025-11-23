import { requestCancellationRepository } from "../repository/appointment.repository";
import { IRequestCancellationRequest, IRequestCancellationResponse } from "../appointment.interface";

export const requestCancellationService = async (appointment: IRequestCancellationRequest): Promise<IRequestCancellationResponse> => {

  try{
    if (!appointment.customer_id || !appointment.appointment_id) {
      return {
        message: "Missing required fields",
        // error: "Missing required fields",
      };
    }
    const result = await requestCancellationRepository(appointment);

    console.log(`${result}`);

    return {
      message: "Waiting for Confirmation",
      ...result
      
    };
  } catch {
    return {
      message: "Error processing cancellation request",
    };
  }
};

import { Request, Response } from "express";
import { IRequestCancellationRequest } from "../appointment.interface";
import { requestCancellationService } from "../services/requestCancellation.service";

export const requestCancellationController = async (req: Request, res: Response) => {
  try {
    const appointmentData: IRequestCancellationRequest = req.body;

    console.log(`Cancellation request received for appointment ID: ${appointmentData.appointment_id}`);
    console.log(`Cancellation request received for appointment ID: ${appointmentData.customer_id}`);

    const result = await requestCancellationService(appointmentData);

    if (result.error) {
      return res.status(400).json(result);
    }

    return res.status(200).json(result);
  } catch (error: any) {
    return res.status(500).json({
      message: "An unexpected server error occurred",
      error: error.message,
    });
  }
};

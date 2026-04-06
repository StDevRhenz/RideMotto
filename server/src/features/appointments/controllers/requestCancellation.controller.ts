import { Request, Response } from "express";
import { IRequestCancellationRequest } from "../appointment.interface";
import { deleteUnavailableDateService, requestCancellationService } from "../services/requestCancellation.service";
import { IrefreshTokenRequest } from "../../auth/auth.interface";

//LESS SECURITY
export const requestCancellationController = async (req: Request, res: Response) => {
  try {
    const appointmentData: IRequestCancellationRequest = req.body;

    //hindi ko pa na checheck if same ung user ng customer_ID and AppointmentID
    // console.log(`Cancellation request received for appointment ID: ${appointmentData.appointment_id}`);
    // console.log(`Cancellation request received for customer ID: ${appointmentData.customer_id}`);

    const result = await requestCancellationService(appointmentData);

    if (result.error) {
      return res.status(400).json(result);
    }

    return res.status(200).json(result);
  } catch (error) {
    return res.status(500).json({
      message: "An unexpected server error occurred"
      // error: error.message,
    });
  }
};

export const deleteUnavailableDateController = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const deleted = await deleteUnavailableDateService(Number(id));

    return res.status(200).json({
      message: "Unavailable date deleted successfully",
      data: deleted,
    });
  } catch (error: any) {
    return res.status(400).json({ message: error.message });
  }
};





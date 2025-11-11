import { Request, Response } from "express";
import { ICreateAppointmentRequest } from "../appointment.interface";
import { createAppointmentService } from "../services/createAppointment.service";

export const createAppointmentController = async (req: Request, res: Response) => {
  try {
    const appointmentData: ICreateAppointmentRequest = req.body;

    const result = await createAppointmentService(appointmentData);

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

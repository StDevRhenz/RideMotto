import { Request, Response } from "express";
import { IUpdateAppointmentRequest } from "../appointment.interface";
import { updateAppointmentService, updateUnavailableDateService } from "../services/updateAppointment.service";
// import {  }


// Only Admin can access this featue
// updateAppointment.controller.ts

export const updateAppointmentController = async (req: Request, res: Response) => {
  try {
    const { appointment_id, mechanic_id, customer_id, schedule_date, schedule_time, status, payment_status } = req.body;

    const result = await updateAppointmentService(appointment_id, {
      appointment_id,
      mechanic_id,
      customer_id,
      schedule_date,
      schedule_time,
      status,
      payment_status,
    });

    return res.status(200).json(result);
  } catch (error) {
    return res.status(500).json({ message: "An unexpected server error occurred" });
  }
};

export const updateUnavailableDateController = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { start_date, end_date, reason } = req.body;

    const updated = await updateUnavailableDateService(Number(id), start_date, end_date, reason);

    return res.status(200).json({
      message: "Unavailable date updated successfully",
      data: updated,
    });
  } catch (error: any) {
    return res.status(400).json({ message: error.message });
  }
};
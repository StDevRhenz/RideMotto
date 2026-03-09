import { Request, Response } from "express";
import { IUpdateAppointmentRequest } from "../appointment.interface";
import { updateAppointmentService } from "../services/updateAppointment.service";
// import {  }


// Only Admin can access this featue
// updateAppointment.controller.ts

export const updateAppointmentController = async (req: Request, res: Response) => {
  try {
    const { appointment_id, mechanic_id, customer_id, schedule_date, schedule_time, status } = req.body;

    const result = await updateAppointmentService(appointment_id, {
      appointment_id,
      mechanic_id,
      customer_id,
      schedule_date,
      schedule_time,
      status,
    });

    return res.status(200).json(result);
  } catch (error) {
    return res.status(500).json({ message: "An unexpected server error occurred" });
  }
};
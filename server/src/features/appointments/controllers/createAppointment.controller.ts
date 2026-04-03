import { Request, Response } from "express";
import { ICreateAppointmentRequest } from "../appointment.interface";
import { createAppointmentService, createUnavailableDateService } from "../services/createAppointment.service";

export const createAppointmentController = async (req: Request, res: Response) => {
  try {
    let proofImagePath;

    if (req.file) {
      proofImagePath = `/uploads/payments/${req.file.filename}`;
    }

    const appointmentData: ICreateAppointmentRequest = {
      customer_id: req.body.customer_id,
      // service_id: req.body.service_id,
      // services: req.body.services, // Array ng service_id at price
      services: typeof req.body.services === 'string'
        ? JSON.parse(req.body.services)
        : req.body.services,
      mechanic_id: req.body.mechanic_id,
      schedule_date: req.body.schedule_date,
      schedule_time: req.body.schedule_time,
      payment_method: req.body.payment_method,
      proof_image_url: proofImagePath,
    };

    const result = await createAppointmentService(appointmentData);


    // console.log("Balong", result);
    // console.log("BODY:", req.body);
    // console.log("FILE:", req.file);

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

export const createUnavailableDateController = async (req: Request, res: Response) => {
  try {
    const { start_date, end_date, reason } = req.body;

    const newDate = await createUnavailableDateService(start_date, end_date, reason);

    return res.status(201).json({
      message: "Unavailable date created successfully",
      data: newDate,
    });
  } catch (error: any) {
    return res.status(400).json({ message: error.message });
  }
};
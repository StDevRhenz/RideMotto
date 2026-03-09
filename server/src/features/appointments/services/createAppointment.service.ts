import { createAppointmentRepository } from "../repository/appointment.repository";
import { ICreateAppointmentRequest, ICreateAppointmentResponse } from "../appointment.interface";

export const createAppointmentService = async (appointment: ICreateAppointmentRequest): Promise<ICreateAppointmentResponse> => {
  if (!appointment.customer_id ||!appointment.services || !Array.isArray(appointment.services) || appointment.services.length === 0 ||!appointment.schedule_date ||!appointment.schedule_time
  ) {
    return {
      message: "Invalid appointment data",
      error: "Missing required fields",
    } as ICreateAppointmentResponse;
  }

  console.log("Ang mga Data ay:", appointment);

  const newAppointment = await createAppointmentRepository(appointment);

  return {
    ...newAppointment,
    message: "Appointment created successfully",
  };
};

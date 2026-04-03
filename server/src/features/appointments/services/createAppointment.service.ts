import { checkOverlapDatesRepository, createAppointmentRepository, createUnavailableDateRepository } from "../repository/appointment.repository";
import { ICreateAppointmentRequest, ICreateAppointmentResponse, StoreUnavailableDate } from "../appointment.interface";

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

export const createUnavailableDateService = async (start_date: string, end_date: string, reason?: string): Promise<StoreUnavailableDate> => {

  if (!start_date || !end_date) {
    throw new Error("start_date and end_date are required");
  }

  const start = new Date(start_date);
  const end = new Date(end_date);
  if (start > end) {
    throw new Error("start_date cannot be after end_date");
  }

  const existing = await checkOverlapDatesRepository(start_date, end_date);
  if (existing.length > 0) {
    throw new Error("Selected dates overlap with existing unavailable dates");
  }

  const newDate = await createUnavailableDateRepository(start_date, end_date, reason || "");
  return newDate;
};

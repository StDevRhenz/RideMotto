import { IUpdateAppointmentResponse, IUpdateAppointmentRequest } from "../appointment.interface"
import { checkOverlapDatesRepository, updateAppointmentRepository, updateUnavailableDateRepository } from "../repository/appointment.repository"; 


export const updateAppointmentService = async (appointment_id: number, appointmentData: IUpdateAppointmentRequest) => {
    console.log(appointmentData);

    try {

        if (!appointmentData.appointment_id) {
        return {
        message: "Missing required field",
        // error: "Missing required fields",
        };
    }

    const result = await updateAppointmentRepository(appointmentData);
    return{
        ...result,
        message: "Update Successfully",
    }
    } catch {
        return {
            message: "Error updating appointment"
        };
    }

}

export const updateUnavailableDateService = async (id: number, start_date: string, end_date: string, reason?: string) => {
    
    if (!id) {
        throw new Error("ID is required");
    }

    if (!start_date || !end_date) {
        throw new Error("start_date and end_date are required");
    }

    if (new Date(start_date) > new Date(end_date)) {
        throw new Error("start_date cannot be after end_date");
    }

  const existing = await checkOverlapDatesRepository(start_date, end_date);
  if (existing.some(d => d.id !== id)) {
    throw new Error("Selected dates overlap with existing unavailable dates");
  }

  const updated = await updateUnavailableDateRepository(id, start_date, end_date, reason || "");
  if (!updated) throw new Error("Unavailable date not found");

  return updated;
};
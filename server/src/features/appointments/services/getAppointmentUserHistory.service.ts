
import { IGetAppointmentUserRequest, IGetAppointmentUserResponse } from "../appointment.interface";
import { getAllAppointmentByCustomerId } from "../repository/appointment.repository";


export const getAppointmentUserHistoryService = async ({ customer_id }: IGetAppointmentUserRequest) => {
  try {
    if (!customer_id) return { message: "Customer ID is required", data: [] };

    const appointments = await getAllAppointmentByCustomerId(customer_id);

    if (!appointments || appointments.length === 0) {
      return { message: "No appointments found", data: [] };
    }

    return { message: "Appointments retrieved", data: appointments };
  } catch (error: any) {
    return { message: "Error retrieving appointments", error: error.message, data: [] };
  }
};

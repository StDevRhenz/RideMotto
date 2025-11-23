import { IGetAppointmentUserRequest, IGetAppointmentUserResponse } from "../appointment.interface";
import { getAllAppointmentByCustomerId } from "../repository/appointment.repository";

interface IAppointmentResponse {
  message: string;
  data: IGetAppointmentUserResponse[];
  error?: string;
}

export const getAppointmentUserHistoryService = async ({
  customer_id,
}: IGetAppointmentUserRequest): Promise<IAppointmentResponse> => {
  try {
    if (!customer_id) return { message: "Customer ID is required", data: [] };

    let appointments = await getAllAppointmentByCustomerId(customer_id);

    if (!appointments || appointments.length === 0) {
      return { message: "No appointments found", data: [] };
    }

    // Optional: replace null mechanic names with "Any"
    appointments = appointments.map(a => ({
      ...a,
      mechanic_firstname: a.mechanic_firstname || "Any",
      mechanic_lastname: a.mechanic_lastname || "",
    }));

    return { message: "Appointments retrieved", data: appointments };
  } catch (error: any) {
    return { message: "Error retrieving appointments", error: error.message, data: [] };
  }
};


import { IGetAppointmentUserRequest, 
  IGetAppointmentUserResponse, 
  IGetAllAppointmentsResponse,
  Appointment,
  IAppointmentResponse,
 } from "../appointment.interface";
import { getAllAppointmentByCustomerId, getAllAppointmentsRepository, getMechanicHistoryRepository, getMechanicReservationsRepository } from "../repository/appointment.repository";



export const getAppointmentUserHistoryService = async ({
  customer_id,
}: IGetAppointmentUserRequest): Promise<IAppointmentResponse> => {
  try {
    if (!customer_id) return { message: "Customer ID is required", data: [] };

    let appointments = await getAllAppointmentByCustomerId(customer_id);

    if (!appointments || appointments.length === 0) {
      return { message: "No appointments found", data: [] };
    }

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

// admin can access this feature
export const getAllAppointmentsService = async (): Promise<IGetAllAppointmentsResponse> => {
  try {
    const appointments: Appointment[] = await getAllAppointmentsRepository();

    if (!appointments || appointments.length === 0) {
      return { message: "No appointments found", appointment: [] };
    }

    const sortedAppointmentsDate = appointments.sort(
      (a, b) => new Date(b.schedule_date).getTime() - new Date(a.schedule_date).getTime()
    );

    console.log("Sorted appointments: ", sortedAppointmentsDate);

    return { message: "Appointments retrieved", appointment: sortedAppointmentsDate };
  } catch (error: any) {
    return { message: "Error retrieving appointments", error: error.message };
  }
};

// Mechanic can access this feature

export const getMechanicHistoryService = async (mechanic_id: string): Promise<IGetAllAppointmentsResponse> => {
  try {
    const appointments = await getMechanicHistoryRepository(mechanic_id);
    if (!appointments || appointments.length === 0) {
      return { message: "No history found", appointment: [] };
    }
    return { message: "History retrieved", appointment: appointments };
  } catch (error: any) {
    return { message: "Error retrieving history", error: error.message };
  }
};

export const getMechanicReservationsService = async (mechanic_id: string): Promise<IGetAllAppointmentsResponse> => {
  try {
    const appointments = await getMechanicReservationsRepository(mechanic_id);
    if (!appointments || appointments.length === 0) {
      return { message: "No reservations found", appointment: [] };
    }
    return { message: "Reservations retrieved", appointment: appointments };
  } catch (error: any) {
    return { message: "Error retrieving reservations", error: error.message };
  }
};


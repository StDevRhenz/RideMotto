import { IGetAppointmentUserRequest, 
  IGetAppointmentUserResponse, 
  IGetAllAppointmentsResponse,
  Appointment,
  IAppointmentResponse,
  ITimeSlotAvailability,
  StoreUnavailableDate,
 } from "../appointment.interface";
import { getAllAppointmentByCustomerId, getAllAppointmentsRepository, getAvailableAppointmentsRepository, getMechanicHistoryRepository, getMechanicReservationsRepository, getUnavailableDatesRepository } from "../repository/appointment.repository";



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

//move ito mamaya
const formatTimeSlot = (time24: string): string => {
  const [hourStr, minuteStr] = time24.split(":");
  const hour = parseInt(hourStr, 10);
  const ampm = hour >= 12 ? "PM" : "AM";
  const hour12 = hour % 12 || 12;
  return `${hour12}:${minuteStr} ${ampm}`;
};

export const getAvailableAppointmentsService = async (date: string) => {
  const { bookedCounts, TIME_SLOTS, MAX_PER_SLOT } =
    await getAvailableAppointmentsRepository(date);

  const slots: ITimeSlotAvailability[] = TIME_SLOTS.map((slot) => {
    const count = bookedCounts[slot] ?? 0;
    const remaining = MAX_PER_SLOT - count;

    return {
      time: formatTimeSlot(slot),
      available: remaining > 0,
      count,
      remaining: Math.max(remaining, 0),
    };
  });

  return { date, slots };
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

export const getUnavailableDatesService = async (): Promise<StoreUnavailableDate[]> => {
  try {
    const data = await getUnavailableDatesRepository();
    return data;

  } catch (error: any) {
    console.error('Service error:', error);
    throw new Error('Error retrieving unavailable dates');
  }
};


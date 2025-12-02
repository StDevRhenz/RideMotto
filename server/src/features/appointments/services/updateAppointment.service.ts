import { IUpdateAppointmentResponse, IUpdateAppointmentRequest } from "../appointment.interface"
import { updateAppointmentRepository } from "../repository/appointment.repository"; 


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

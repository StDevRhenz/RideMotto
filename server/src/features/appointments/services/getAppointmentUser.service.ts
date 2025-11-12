
import { IGetAppointmentUserResquest, IGetAppointmentUserResponse } from "../appointment.interface";
import { getAppointmentById } from "../repository/appointment.repository";


export const getAppointmentUserService = async ({ appointment_id }: IGetAppointmentUserResquest) => {
    try {

        const getUser = await getAppointmentById (appointment_id);

        if (!getUser) {
            return {
                message: "Appointment not found",
                // error: "No appointment with the given ID"
            };
        }

        if( !appointment_id ){
            return {
                message: "Appointment ID is required",
                // error: "Invalid appointment ID"
            };
        }

        return {
            message: "Appointment retrieved successfully",
            ...getUser
        }
    } catch (error: any) {
        return {
            message: "Error retrieving appointment",
            error: error.message
        };
    }
};

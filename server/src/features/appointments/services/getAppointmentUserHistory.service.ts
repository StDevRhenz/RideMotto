
import { IGetAppointmentUserResquest, IGetAppointmentUserResponse } from "../appointment.interface";
import { getAllAppointmentByCustomerId } from "../repository/appointment.repository";


export const getAppointmentUserHistoryService = async ({ customer_id }: IGetAppointmentUserResquest) => {
    try {

        const getUser = await getAllAppointmentByCustomerId(customer_id);

        if (!getUser) {
            return {
                message: "Appointment not found",
                // error: "No appointment with the given ID"
            };
        }

        if( !customer_id ){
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

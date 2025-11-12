import { Request, Response } from "express"
// import { getAppointmentUserService } from "../services/getAppointmentUser.service";
import { IGetAppointmentUserResponse, IGetAppointmentUserResquest } from "../appointment.interface";
import { getAppointmentUserService } from "../services/getAppointmentUser.service";


export const getAppointmentUserController = async (req: Request, res: Response) =>{
    try{

        const { appointment_id } = req.body;

        const result = await getAppointmentUserService({ appointment_id });

        if(result.error){
            return res.status(400).json(result);
        }

        return res.status(200).json(result);
    }
    catch(error){
        return res.status(500).json({
            message: "Something went wrong",
            error: "Something went wrong",
        });
    }
}
import { Request, Response } from "express"
// import { getAppointmentUserService } from "../services/getAppointmentUser.service";
import { IGetAppointmentUserResponse, IGetAppointmentUserResquest } from "../appointment.interface";
import { getAppointmentUserHistoryService } from "../services/getAppointmentUserHistory.service";


export const getAppointmentUserHistoryController = async (req: Request, res: Response) =>{
    try{

        const { customer_id } = req.body;

        const result = await getAppointmentUserHistoryService({ customer_id });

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
import { Request, Response } from "express"
// import { getAppointmentUserService } from "../services/getAppointmentUser.service";
import { IGetAppointmentUserResponse, IGetAppointmentUserRequest } from "../appointment.interface";
import { getAllAppointmentsService, getAppointmentUserHistoryService, getMechanicHistoryService, getMechanicReservationsService } from "../services/getAppointmentUserHistory.service";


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
            message: "Something wents wrong",
            error: "Something went wrong",
        });
    }
}

// admin can access this feature
export const getAllAppointmentsController = async (req: Request, res: Response) => {

  try {

    const result = await getAllAppointmentsService();

    return res.status(200).json(result);
  } catch (error) {
    return res.status(500).json({
      message: "an unexpected server error occurred",
    });
  }
}



// mechanic can access this feature ← BAGO
export const getMechanicHistoryController = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const result = await getMechanicHistoryService(id);
    return res.status(200).json(result);
  } catch (error) {
    return res.status(500).json({ message: "an unexpected server error occurred" });
  }
};

export const getMechanicReservationsController = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const result = await getMechanicReservationsService(id);
    return res.status(200).json(result);
  } catch (error) {
    return res.status(500).json({ message: "an unexpected server error occurred" });
  }
};
import { Request, Response } from "express"
// import { getAppointmentUserService } from "../services/getAppointmentUser.service";

import { getCompanyService, getPaymentTrackingbyIdService } from "../services/getCompanyService";

export const getCompanyLocationController = async (req: Request, res: Response) => {

  try {
    const companyLoc = await getCompanyService();

    return res.status(200).json(companyLoc);
    
    //ayusin later yung response specially location data
  } catch (error) {
    return res.status(500).json({
      message: "an unexpected server error occurred",
    });
  }
}

export const getPaymentTrackingbyIdController = async (req: Request, res: Response) => {
  try {

    //di ko alam kung anong paramter ang ilalagay hahaha 
    // tracking id ba? check mo nalang sa customerLocation kung kaya makapag pasa ng current trackingid na pwede ipasa dun sa Customerservicestatus
    
    const appointmentUserService = await getPaymentTrackingbyIdService();

    // return res.status(200).json(appointmentUserService);

  } catch (error) {
    return res.status(500).json({
      message: "an unexpected server error occurred",
    });
  }
};
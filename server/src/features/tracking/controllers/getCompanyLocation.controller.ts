import { Request, Response } from "express"
// import { getAppointmentUserService } from "../services/getAppointmentUser.service";

import { getCompanyService } from "../services/getCompanyService";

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
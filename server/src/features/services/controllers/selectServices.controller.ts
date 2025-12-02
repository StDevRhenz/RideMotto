import { Request, Response } from "express";
import { selectServices } from "../services/selectServices";


//Ginamit din ng Customer and admin sa pagkuha ng services
export const selectServiceController = async (req: Request, res: Response) => {
    try {
        const result = await selectServices();
        return res.status(200).json(result);
    } catch (error: any) {
        return res.status(500).json({
            message: "Something went wrong while fetching services",
            error: error.message,
        });
    }
};
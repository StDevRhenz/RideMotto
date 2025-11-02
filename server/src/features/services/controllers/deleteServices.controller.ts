import { Request, Response } from "express";
import { deleteServices } from "../services/deleteServices";

export const deleteServicesController = async (req: Request, res: Response) => {
    try {
        const { service_id } = req.body;

        const result = await deleteServices(service_id);

        if (result.error) {
            return res.status(400).json(result);
        }

        return res.status(200).json(result);
    } catch (error: any) {
        return res.status(500).json({
            message: "Something went wrong ",
            error: error.message,
        });
    }
};
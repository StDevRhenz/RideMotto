import { Request, Response } from "express";
import { updateService } from "../services/update.services";

export const updateServicesController = async (req: Request, res: Response) => {
    try {
        const { service_id, name, description, price, availability, image_url } = req.body;

        const result = await updateService(service_id, name, description, price, availability, image_url);

        if (result.error) {
            return res.status(400).json(result);
        }

        return res.status(200).json(result);
    } catch (error: any) {
        return res.status(500).json({
            message: "Something went wrong",
            error: error.message,
        });
    }
};
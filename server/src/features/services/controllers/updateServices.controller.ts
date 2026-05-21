import { Request, Response } from "express";
import { updateService } from "../services/update.services";

export const updateServicesController = async (req: Request, res: Response) => {
    try {
        const file = req.file;
        const image_url = file ? `/uploads/services/${file.filename}` : req.body.image_url;
        const { service_id, name, description, price, availability, discount_type, discount_value } = req.body;
        const parsedServiceId = service_id !== undefined ? Number(service_id) : service_id;
        const parsedPrice = price !== undefined ? Number(price) : price;
        const parsedAvailability = typeof availability === "string" ? availability === "true" : availability;
        const parsedDiscountValue = discount_value !== undefined ? Number(discount_value) : discount_value;

        const result = await updateService(
            parsedServiceId,
            name,
            description,
            parsedPrice,
            parsedAvailability,
            image_url,
            discount_type,
            parsedDiscountValue
        );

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

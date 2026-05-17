import { Request, Response } from "express";
import { addService } from "../services/addServices";
import { IAddServiceRequest, IAddServiceResponse, IUser } from "../services.interface";

export const addServiceController = async(req: Request, res: Response): Promise<Response<IAddServiceResponse>> => {
    try {
        console.log("TRIGGERED");
        const file = req.file;
        const image_url = file ? `/uploads/services/${file.filename}` : req.body.image_url;
        const {user_id, role, name, description, price } = req.body;
        const parsedUserId = user_id !== undefined ? Number(user_id) : user_id;
        const parsedPrice = price !== undefined ? Number(price) : price;

        const result = await addService(parsedUserId, role, name, description, parsedPrice, image_url);
        
        if (result.error) {
            return res.status(400).json(result);
        }
        return res.status(201).json(result);

    } catch (error: any) {
        return res.status(500).json({ 
            message: "Something went wrong", 
            error: error.message
        });
    }
}

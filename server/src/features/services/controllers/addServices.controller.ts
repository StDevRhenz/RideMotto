import { Request, Response } from "express";
import { addService } from "../services/addServices";
import { IAddServiceRequest, IAddServiceResponse, IUser } from "../services.interface";

export const addServiceController = async(req: Request, res: Response): Promise<Response<IAddServiceResponse>> => {
    try {
        console.log("TRIGGERED");
        const {user_id, role, name, description, price, image_url } = req.body;

        const result = await addService(user_id, role, name, description, price, image_url);
        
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
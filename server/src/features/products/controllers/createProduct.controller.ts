import { Request, Response } from "express";
 import { createProductServices } from "../services/createProduct.services";
import { ICreateProductResponse } from "../products.interface";


export const createProductController = async (req: Request, res: Response): Promise<Response<ICreateProductResponse>> => {
    try {

        //iadd kung sino ang nag update
        // tatanggalin ang quantity sa product creation
        // image_url ay gagawing optional na lang
        // Hindi pa maayos ang validation dito, ayusin pa
        // fix the response galing sa service to controller
        const { productname, description, price, availability, category, image_url, quantity } = req.body;

        const result = await createProductServices({ productname, description, price, availability, category, image_url, quantity });
        
        if (result.error) {
            return res.status(400).json(result);
        }

        return res.status(201).json(result);
    
    } catch (error) {
        return res.status(500).json({ 
            message: "Something went wrong",
            error: "Something went wrong",
         });
    }
}
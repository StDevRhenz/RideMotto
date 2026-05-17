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
        const file = req.file;
        const image_url = file ? `/uploads/products/${file.filename}` : req.body.image_url;
        const { productname, description, price, availability, category, quantity, discount_type, discount_value } = req.body;
        const parsedPrice = price !== undefined ? Number(price) : price;
        const parsedAvailability = typeof availability === "string" ? availability === "true" : availability;
        const parsedQuantity = quantity !== undefined ? Number(quantity) : quantity;
        const parsedDiscountValue = discount_value !== undefined ? Number(discount_value) : discount_value;

        const result = await createProductServices({
            productname,
            description,
            price: parsedPrice,
            availability: parsedAvailability,
            category,
            image_url,
            quantity: parsedQuantity,
            discount_type,
            discount_value: parsedDiscountValue,
        });
        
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

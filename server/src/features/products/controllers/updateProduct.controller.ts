import { Request, Response } from "express";
import { IUpdateProductRequest,IUpdateProductResponse } from "../products.interface";
import { updateProductServices } from "../services/updateProduct.services";

export const updateProductController = async (req: Request<{}, {}, IUpdateProductRequest>, res: Response): Promise<Response<IUpdateProductResponse>> => {
    
    console.log("Update Product Controller Invoked", req.body);

    try {

        const {user_id, product_id, productname, description, price, availability, image_url, quantity, category } = req.body;
        

        const result = await updateProductServices(product_id, {user_id, product_id, productname, description, price, availability, image_url, quantity, category });

        if(result.error){
            return res.status(404).json(result)
        }

        return res.status(200).json({
            message: result.message,
            product: result.product,
        });

    } catch (error) {
        return res.status(500).json({
            message: "Something went wrong",
            error: "Something went wrong",
        });
    }


}
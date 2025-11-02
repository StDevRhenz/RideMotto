import { Request, Response } from "express";
import { IDeleteProductResponse } from "../products.interface";
import { deleteProductServices } from "../services/deleteProduct.services";


export const deleteProductController = async (req: Request, res: Response): Promise<Response<IDeleteProductResponse>>  => {

    console.log("Delete Product Controller Invoked");
    try {
        
        const productId = req.params.id;

        const result = await deleteProductServices({ product_id: Number(productId) });

        if (!result) {
            return res.status(404).json({
                message: "Product not found",
            });
        }

        return res.status(200).json({
            message: result.message
        });
    } catch (error) {
        return res.status(500).json({
            message: "Something went wrong",
            error: "Something went wrong",
        });
    }
}
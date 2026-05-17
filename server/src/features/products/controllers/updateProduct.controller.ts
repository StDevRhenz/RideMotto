import { Request, Response } from "express";
import { IUpdateProductRequest,IUpdateProductResponse } from "../products.interface";
import { updateProductServices } from "../services/updateProduct.services";

export const updateProductController = async (req: Request<{}, {}, IUpdateProductRequest>, res: Response): Promise<Response<IUpdateProductResponse>> => {
    
    console.log("Update Product Controller Invoked", req.body);

    try {

        const file = req.file;
        const image_url = file ? `/uploads/products/${file.filename}` : req.body.image_url;
        const {user_id, product_id, productname, description, price, availability, quantity, category, discount_type, discount_value } = req.body;
        const parsedProductId = product_id !== undefined ? Number(product_id) : product_id;
        const parsedUserId = user_id !== undefined ? Number(user_id) : user_id;
        const parsedPrice = price !== undefined ? Number(price) : price;
        const parsedAvailability = typeof availability === "string" ? availability === "true" : availability;
        const parsedQuantity = quantity !== undefined ? Number(quantity) : quantity;
        const parsedDiscountValue = discount_value !== undefined ? Number(discount_value) : discount_value;
        

        const result = await updateProductServices(parsedProductId, {
            user_id: parsedUserId,
            product_id: parsedProductId,
            productname,
            description,
            price: parsedPrice,
            availability: parsedAvailability,
            image_url,
            quantity: parsedQuantity,
            category,
            discount_type,
            discount_value: parsedDiscountValue,
        });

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

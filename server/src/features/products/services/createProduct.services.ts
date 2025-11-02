import { checkProductValidation } from "../utils/validation.util"
import { ICreateProductRequest } from "../products.interface";
import { createProductRepository } from "../repository/product.repository";
export const createProductServices = async (product: ICreateProductRequest) => {

    const isValid = checkProductValidation(product);

    if (!isValid.valid) {
        return {
            message: isValid.message,
            error: isValid.error
        };
    }

    const result = await createProductRepository(product);

    if (!result) {
        return {
            message: "Product creation failed",
            error: "Database error"
        };
    }

    return {
        message: "Product created successfully",
        product,
    };





}
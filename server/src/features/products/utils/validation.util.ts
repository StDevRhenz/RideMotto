import { ICreateProductRequest } from "../products.interface";

export const checkProductValidation = (product: ICreateProductRequest)=> {

    const { productname, description, price, availability } = product;


    if (!productname || !description || price === undefined || availability === undefined) {
        return { valid: false, message: "Missing required fields", error: "Missing required fields" };
    }

    if (typeof price !== 'number' || price < 0) {
        return { valid: false, message: "Invalid price", error: "Invalid price" };
    }

    if (typeof availability !== 'boolean') {
        return { valid: false, message: "Invalid availability", error: "Invalid availability" };
    }

    return { valid: true, message: "Valid" };
}

export const isValidPrice = (price: number): boolean => {
    return price >= 0;
}
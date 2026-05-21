import { ICreateProductRequest } from "../products.interface";

const DISCOUNT_TYPES = ["none", "percentage", "fixed"];

export const checkProductValidation = (product: any)=> {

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

    if (!isValidDiscount(product.discount_type, product.discount_value)) {
        return { valid: false, message: "Invalid discount", error: "Invalid discount" };
    }

    return { valid: true, message: "Valid" };
}

export const isValidPrice = (price: number): boolean => {
    return price >= 0;
}

export const isValidDiscount = (discountType?: string, discountValue?: number): boolean => {
    const type = discountType ?? "none";
    const value = discountValue ?? 0;

    if (!DISCOUNT_TYPES.includes(type)) return false;
    if (typeof value !== "number" || Number.isNaN(value) || value < 0) return false;
    if (type === "percentage" && value > 100) return false;

    return true;
}

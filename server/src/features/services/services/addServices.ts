import { addServicetoDb } from "../repository/services.repository";
import { checkPriceValidation, checkDescriptionValidation, checkDiscountValidation } from "../utils/checkValidation";
import { findUserByEmail, findUserById } from "../../auth/repository/user.repository";

export const addService = async (
    user_id: number,
    role: string,
    name: string,
    description?: string,
    price?: number,
    image_url?: string,
    availability?: boolean,
    discount_type?: string,
    discount_value?: number
) => {

    if(!role || !name || !description || price === undefined){
        return { message: "Missing required fields", error: "Missing required fields" };
    }
    

    const user = await findUserById(user_id);
    if(!user){
        return { message: "User not found", error: "User not found" };
    }

    if(user.role !== "admin" && user.role !== "staff"){
        return { message: "Unauthorized to add service", error: "Unauthorized" };
    }


    const allowedRoles = ['admin', 'staff'];

    if(!checkPriceValidation(price)){
        return { message: "Invalid price", error: "Invalid price" };
    }

    if(!checkDescriptionValidation(description)){
        return { message: "Invalid description", error: "Invalid description" };
    }

    if(!checkDiscountValidation(discount_type, discount_value)){
        return { message: "Invalid discount", error: "Invalid discount" };
    }

    const serviceData = {
        user_id,
        role,
        name,
        description,
        price,
        availability,
        image_url,
        discount_type: discount_type as "none" | "percentage" | "fixed" | undefined,
        discount_value
    };


    const result = await addServicetoDb(serviceData);

    if(!result){
        return { message: "Failed to add service", error: "Failed to add service" };
    }
    
    return {
        message: "Service added successfully HAHAH",
    }
};

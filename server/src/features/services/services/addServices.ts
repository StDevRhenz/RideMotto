import { addServicetoDb } from "../repository/services.repository";
import { checkPriceValidation, checkDescriptionValidation } from "../utils/checkValidation";
import { findUserByEmail, findUserById } from "../../auth/repository/user.repository";

export const addService = async (user_id: number, role: string, name: string, description?: string, price?: number, image_url?: string) => {

    if(!role || !name || !description || !price || !image_url){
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

    if(!allowedRoles.includes(role)){
        return { message: "Unauthorized to add service", error: "Unauthorized" };
    }

    const serviceData = {
        user_id,
        role,
        name,
        description,
        price,
        image_url
    };


    const result = await addServicetoDb(serviceData);

    if(!result){
        return { message: "Failed to add service", error: "Failed to add service" };
    }
    
    

    return {
        message: "Service added successfully HAHAH",
    }
};
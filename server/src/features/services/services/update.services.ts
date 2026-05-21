import { updateServiceInDb } from "../repository/services.repository";
import { checkDiscountValidation } from "../utils/checkValidation";


export const updateService = async (
    service_id: number,
    name?: string,
    description?: string,
    price?: number,
    availability?: boolean,
    image_url?: string,
    discount_type?: string,
    discount_value?: number
) => {
    if (!service_id) {
        return { message: "Service ID is required", error: "Missing service_id" };
    }

    if (!checkDiscountValidation(discount_type, discount_value)) {
        return { message: "Invalid discount", error: "Invalid discount" };
    }
    
    const updatedService = await updateServiceInDb(service_id, {
        name,
        description,
        price,
        availability,
        image_url,
        discount_type: discount_type as "none" | "percentage" | "fixed" | undefined,
        discount_value,
    });

    if (!updatedService) {
        return { message: "Service not found or update failed", error: "Not found" };
    }

    return { message: "Service updated successfully", service: updatedService };
};

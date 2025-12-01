import { updateServiceInDb } from "../repository/services.repository";


export const updateService = async (service_id: number, name?: string, description?: string, price?: number, availability?: boolean, image_url?: string) => {
    if (!service_id) {
        return { message: "Service ID is required", error: "Missing service_id" };
    }
    
    const updatedService = await updateServiceInDb(service_id, {
        name,
        description,
        price,
        availability,
        image_url,
    });

    if (!updatedService) {
        return { message: "Service not found or update failed", error: "Not found" };
    }

    return { message: "Service updated successfully", service: updatedService };
};
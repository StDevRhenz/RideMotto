import { deleteServiceFromDb } from "../repository/services.repository";

export const deleteServices = async (service_id: number) => {
    if (!service_id) {
        return { message: "Service ID is required", error: "Missing service_id" };
    }

    const result = await deleteServiceFromDb(service_id);

    if (!result) {
        return { message: "Service not found or already deleted", error: "Not found" };
    }

    return { message: "Service deleted successfully", service: result };
};
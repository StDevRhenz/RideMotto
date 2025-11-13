import { selectServicesFromDb } from "../repository/services.repository";

export const selectServices = async () => {
    try {
        const result = await selectServicesFromDb();

        // Make sure result.services is always an array
        if (!result.services || result.services.length === 0) {
            return { message: "No services found", services: [] };
        }

        // Just return the object from DB directly
        return result;
    } catch (error: any) {
        console.error("Error selecting services:", error);
        return { message: error.message || "Error selecting services", services: [] };
    }
};
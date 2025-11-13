import { selectServicesFromDb } from "../repository/services.repository";

export const selectServices = async () => {
    try {
        const services = await selectServicesFromDb();

        if (!services || services.services?.length === 0) {
            return { message: "No services found", services: [] };
        }

        return { message: "Services retrieved successfully", services };
    } catch (error: any) {
        console.error("Error selecting services:", error);
        return { message: error.message || "Error selecting services", services: [] };
    }
};
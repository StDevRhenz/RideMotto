import { selectServicesFromDb } from "../repository/services.repository";

export const selectServices = async () => {
    try {
        const services = await selectServicesFromDb();

        if (!services || services.length === 0) {
            return { message: "No services found", services: [] };
        }

        return { message: "Services retrieved successfully", services };
    } catch (error) {
        throw new Error("Error selecting services");
    }
};
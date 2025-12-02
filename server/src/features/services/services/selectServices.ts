import { selectServicesFromDb } from "../repository/services.repository";
import { ISelectServiceResponse, IMechanic, Service } from "../services.interface";

export const selectServices = async (): Promise<ISelectServiceResponse> => {
    try {
        const result = await selectServicesFromDb();
        //nagrereturn ng same Service and Imechanic interface galing services.interface.ts
        const services: Service[] = result.services ?? [];
        const mechanics: IMechanic[] = result.mechanics ?? [];

        if (services.length === 0 && mechanics.length === 0) {
            return { 
                message: "No services or mechanics found", 
                services: [],
                mechanics: []
            };
        }

        console.log("Selected services and mechanics:", { services, mechanics });

        return {
            message: "Success",
            services,
            mechanics
        };
    } catch (error: any) {
        console.error("Error selecting services:", error);
        return {
            message: error.message || "Error selecting services",
            services: [],
            mechanics: []
        };
    }
};
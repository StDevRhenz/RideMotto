import { pool } from "../../../config/db";
import {IAddServiceResponse, Service, ISelectServiceResponse, IMechanic } from "../services.interface";


// Add a new service
export async function addServicetoDb(serviceData: Service): Promise<IAddServiceResponse> {
    try {
        console.log("Adding service to DB:", serviceData);
        
        const {name, description, price, availability, image_url, discount_type, discount_value} = serviceData;

        const result = await pool.query(
            `INSERT INTO services (
                name,
                description,
                price,
                availability,
                image_url,
                discount_type,
                discount_value
            )
            VALUES ($1, $2, $3, COALESCE($4, TRUE), $5, COALESCE($6, 'none'), COALESCE($7, 0)) RETURNING *`,
            [name, description, price, availability, image_url, discount_type, discount_value]
        );
        return result.rows[0];

    } catch (error) {
        console.error("Error adding service:", error);
        throw error;
    }
}

// Delete a service by ID
export const deleteServiceFromDb = async (service_id: number) => {
    try {
        const result = await pool.query(
            `DELETE FROM services WHERE service_id = $1 RETURNING *`,
            [service_id]
        );

        return result.rows[0];
    } catch (error) {
        console.error("Error deleting service:", error);
        throw error;
    }
};

// Select all services
export const selectServicesFromDb = async (): Promise<ISelectServiceResponse> => {
    try {
        // Get all services
        const servicesResult = await pool.query<Service>(
            `SELECT * FROM services ORDER BY created_at DESC`
        );

        // Get all mechanics (even if not yet in mechanics_users)
        const mechanicsResult = await pool.query<IMechanic>(
            `SELECT 
                u.user_id,
                u.user_id AS mechanic_id,  -- ← user_id na ang mechanic_id!
                u.firstname,
                u.lastname,
                u.email,
                u.role,
                u.image_url,
                m.specialty
            FROM users u
            LEFT JOIN mechanics_users m ON u.user_id = m.user_id
            WHERE u.role = 'mechanic'
            ORDER BY u.firstname`
        );

        return {
            message: "Services and mechanics retrieved successfully",
            services: servicesResult.rows,
            mechanics: mechanicsResult.rows
        };
    } catch (error) {
        console.error("Error fetching services or mechanics:", error);
        throw error;
    }
};

// Update a service
export const updateServiceInDb = async (service_id: number, updatedData: Partial<Service>): Promise<Service | null> => {
    try {
        const { name, description, price, availability, image_url, discount_type, discount_value } = updatedData;

        const result = await pool.query(
            `UPDATE services 
             SET name = COALESCE($1, name),
                 description = COALESCE($2, description),
                 price = COALESCE($3, price),
                 availability = COALESCE($4, availability),
                 image_url = COALESCE($5, image_url),
                 discount_type = COALESCE($6, discount_type),
                 discount_value = COALESCE($7, discount_value)
             WHERE service_id = $8
             RETURNING *`,
            [name, description, price, availability, image_url, discount_type, discount_value, service_id]
        );

        return result.rows[0] || null;
    } catch (error) {
        console.error("Error updating service:", error);
        throw error;
    }
};

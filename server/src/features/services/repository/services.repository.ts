import { pool } from "../../../config/db";
import { IUser, IAddServiceRequest, IAddServiceResponse, Service } from "../services.interface";


// Add a new service
export async function addServicetoDb(serviceData: Service): Promise<IAddServiceResponse> {
    console.log("Adding service to DB:", serviceData);
    
    const {name, description, price, image_url} = serviceData;

    const result = await pool.query(
        `INSERT INTO services (name, description, price, image_url)
        VALUES ($1, $2, $3, $4) RETURNING *`,
        [name, description, price, image_url]
    );

    return result.rows[0];
}

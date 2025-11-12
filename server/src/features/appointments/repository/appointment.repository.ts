import { pool } from "../../../config/db";
import { ICreateAppointmentRequest, ICreateAppointmentResponse } from "../appointment.interface";

export const createAppointmentRepository = async (
  appointment: ICreateAppointmentRequest
): Promise<ICreateAppointmentResponse> => {
  try {
    const query = `
      INSERT INTO appointments 
        (customer_id, service_id, mechanic_id, schedule_date, status)
      VALUES 
        ($1, $2, $3, $4, $5)
      RETURNING *;`;

    const values = [
      appointment.customer_id,
      appointment.service_id,
      appointment.mechanic_id || null,
      appointment.scheduled_date,
      appointment.status || "pending",
    ];

    const result = await pool.query(query, values);

    return result.rows[0];
  } catch (error: any) {
    console.error("Database Error:", error.message);
    throw new Error(`Error creating appointment: ${error.message}`);
  }
}

export const getAppointmentById = async (appointment_id: number): Promise<ICreateAppointmentResponse> => {
    try {
        const result = await pool.query(`SELECT * FROM appointments WHERE appointment_id = $1`, [appointment_id]);
        return result.rows[0];
    } catch (error) {
        throw error;
    }
}

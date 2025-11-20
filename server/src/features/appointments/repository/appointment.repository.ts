import { pool } from "../../../config/db";
import { 
  ICreateAppointmentRequest,
  ICreateAppointmentResponse,
  IUpdateAppointmentRequest,
  IUpdateAppointmentResponse
  } from "../appointment.interface";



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
      appointment.status || "Pending",
    ];

    const result = await pool.query(query, values);

    return result.rows[0];
  } catch (error: any) {
    console.error("Database Error:", error.message);
    throw new Error(`Error creating appointment: ${error.message}`);
  }
}

export const getAllAppointmentByCustomerId = async (customer_id: number) => {
  try {
    const result = await pool.query(
      `SELECT a.appointment_id,
              a.customer_id,
              a.service_id,
              s.name AS service_name,
              s.description AS service_description,
              s.price AS service_price,
              s.image_url AS service_image_url,
              a.mechanic_id,
              u.firstname AS mechanic_firstname,
              u.lastname AS mechanic_lastname,
              a.schedule_date,
              a.status,
              a.created_at,
              a.updated_at
       FROM appointments a
       LEFT JOIN services s ON a.service_id = s.service_id
       LEFT JOIN users u ON a.mechanic_id = u.user_id
       WHERE a.customer_id = $1
       ORDER BY a.schedule_date DESC`,
      [customer_id]
    );

    return result.rows;
  } catch (error) {
    throw error;
  }
};


//paayos nga a
export interface IRequestCancellationRequest {
  appointment_id: number;
}

export const requestCancellationRepository = async (
  IRequestCancellationRequest: IRequestCancellationRequest
): Promise<ICreateAppointmentResponse> => {
  try {
    const query = `
      UPDATE appointments
      SET status = 'Requesting Cancellation'
      WHERE appointment_id = $1
      RETURNING *;`;

    const values = [IRequestCancellationRequest.appointment_id];

    const result = await pool.query(query, values);

    return result.rows[0] as ICreateAppointmentResponse;
  } catch (error: any) {
    console.error("Database Error:", error.message);
    throw new Error(`Error cancelling appointment: ${error.message}`);
  }
}

export const updateAppointmentRepository = async (appointmentData: IUpdateAppointmentRequest): Promise<IUpdateAppointmentResponse> => {
  try {
    const query = `
      UPDATE appointments
      SET mechanic_id = COALESCE($1, mechanic_id),
          customer_id = COALESCE($2, customer_id),
          service_id = COALESCE($3, service_id),
          schedule_date = COALESCE($4, schedule_date),
          status = COALESCE($5, status)
      WHERE appointment_id = $6
      RETURNING *;`;

    const values = [
      appointmentData.mechanic_id,
      appointmentData.customer_id,
      appointmentData.service_id,
      appointmentData.schedule_date,
      appointmentData.status,
      appointmentData.appointment_id
    ];

    const result = await pool.query(query, values);

    return result.rows[0];
  } catch (error: any) {
    console.error("Database Error:", error.message);
    throw new Error(`Error updating appointment: ${error.message}`);
  }
}

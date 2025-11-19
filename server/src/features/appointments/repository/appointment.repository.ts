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
      appointment.status || "pending",
    ];

    const result = await pool.query(query, values);

    return result.rows[0];
  } catch (error: any) {
    console.error("Database Error:", error.message);
    throw new Error(`Error creating appointment: ${error.message}`);
  }
}

export const getAllAppointmentByCustomerId = async (customer_id: number): Promise<ICreateAppointmentResponse> => {
    try {
        const result = await pool.query(`SELECT * FROM appointments WHERE customer_id = $1`, [customer_id]);
        return result.rows[0];
    } catch (error) {
        throw error;
    }
}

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
      SET status = 'pending'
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

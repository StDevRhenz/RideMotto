import { pool } from "../../../config/db";
import { RescueHistoryRecord } from "../tracking.interface";

export async function getRescueHistoryByCustomerId(customerId: number): Promise<RescueHistoryRecord[]> {
  const query = `
    SELECT 
      t.tracking_id,
      t.customer_id,
      t.mechanic_id,
      t.problem_description,
      t.problem_type,
      t.vehicle_type,
      t.vehicle_unit,
      t.problem_image_url,
      t.status,
      t.created_at,
      t.updated_at,
      rp.rescue_fee,
      rp.payment_status,
      rp.payment_method,
      rp.paid_at,
      m.firstname AS mechanic_firstname,
      m.lastname AS mechanic_lastname,
      m.phone AS mechanic_phone,
      mu.specialty AS mechanic_specialty
    FROM tracking t
    LEFT JOIN rescue_payments rp ON t.tracking_id = rp.tracking_id
    LEFT JOIN users m ON t.mechanic_id = m.user_id
    LEFT JOIN mechanics_users mu ON t.mechanic_id = mu.user_id
    WHERE t.customer_id = $1
      AND t.status = 'Completed'
    ORDER BY t.updated_at DESC
  `;

  try {
    const result = await pool.query(query, [customerId]);
    return result.rows as RescueHistoryRecord[];
  } catch (error) {
    console.error("Error fetching rescue history:", error);
    throw error;
  }
}

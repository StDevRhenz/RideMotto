import { pool } from "../../../config/db";
import { AssistanceRequest } from "../tracking.interface";

export async function requestAssistanceToDb(data: AssistanceRequest) {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // ✅ Prevent double booking: auto-cancel any previous "requesting" rows for this customer
    await client.query(
      `UPDATE tracking
       SET status = 'Cancelled', updated_at = NOW()
       WHERE customer_id = $1
         AND status = 'requesting'`,
      [data.customer_id]
    );

    const insertQuery = `
      INSERT INTO tracking (
        customer_id, customer_lat, customer_long,
        problem_description, problem_type,
        vehicle_type, vehicle_unit, 
        problem_image_url, status
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      RETURNING *
    `;

    const values = [
      data.customer_id,
      data.customer_lat,
      data.customer_long,
      data.problem_description || "",
      data.problem_type || null,
      data.vehicle_type || null,
      data.vehicle_unit || null,
      data.problem_image_url || null,  // ✅
      "requesting"
    ];

    const result = await client.query(insertQuery, values);
    const tracking = result.rows[0];

    // Simple mechanic assignment (first available mechanic)
    const mechQuery = `
      SELECT u.user_id
      FROM users u
      WHERE u.role = 'mechanic'
      LIMIT 1
    `;
    const mechResult = await client.query(mechQuery);
    const mechanic = mechResult.rows[0];

    // Don't auto-assign mechanic anymore - let mechanic accept via socket
    // Status stays as "requesting" until mechanic accepts

    await client.query("COMMIT");
    return tracking;

  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}

export async function getPaymentTrackingbyIdRepository() {
  try {
    
  } catch (error) {
    
  }
}
import { pool } from "../../../config/db";
import { AssistanceRequest } from "../tracking.interface";

export async function requestAssistanceToDb(data: AssistanceRequest) {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // Insert into tracking table
    const insertQuery = `
      INSERT INTO tracking (
        customer_id, customer_lat, customer_long, problem_description, status
      ) VALUES ($1, $2, $3, $4, $5)
      RETURNING tracking_id, customer_id, customer_lat, customer_long, problem_description, status
    `;

    const values = [
      data.customer_id,
      data.customer_lat,
      data.customer_long,
      data.problem_description || "",
      "pending"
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

    if (mechanic) {
      // Update tracking with mechanic_id
      const updateQuery = `
        UPDATE tracking
        SET mechanic_id = $1, status = 'en requesting'
        WHERE tracking_id = $2
        RETURNING *
      `;
      const updateValues = [mechanic.user_id, tracking.tracking_id];
      const updatedTracking = await client.query(updateQuery, updateValues);
      await client.query("COMMIT");
      return updatedTracking.rows[0];
    }

    await client.query("COMMIT");
    return tracking;

  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}

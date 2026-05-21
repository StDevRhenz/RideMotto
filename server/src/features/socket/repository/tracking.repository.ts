import { pool } from "../../../config/db";

/**
 * Get tracking record by customer_id (most recent)
 */
export async function getTrackingByCustomerId(customerId: number): Promise<any | null> {
  try {
    const query = `
      SELECT * FROM tracking 
      WHERE customer_id = $1 
      ORDER BY created_at DESC 
      LIMIT 1
    `;
    const result = await pool.query(query, [customerId]);
    return result.rows[0] || null;
  } catch (error) {
    console.error("Error getting tracking by customer_id:", error);
    return null;
  }
}

/**
 * Get tracking record by mechanic_id (most recent active)
 */
export async function getTrackingByMechanicId(mechanicId: number): Promise<any | null> {
  try {
    const query = `
      SELECT * FROM tracking 
      WHERE mechanic_id = $1 
      AND status IN ('en route', 'arrived')
      ORDER BY created_at DESC 
      LIMIT 1
    `;
    const result = await pool.query(query, [mechanicId]);
    return result.rows[0] || null;
  } catch (error) {
    console.error("Error getting tracking by mechanic_id:", error);
    return null;
  }
}

/**
 * Get tracking record by tracking_id
 */
export async function getTrackingById(trackingId: number): Promise<any | null> {
  try {
    const query = `SELECT * FROM tracking WHERE tracking_id = $1`;
    const result = await pool.query(query, [trackingId]);
    return result.rows[0] || null;
  } catch (error) {
    console.error("Error getting tracking by id:", error);
    return null;
  }
}

/**
 * Update tracking status
 */
export async function updateTrackingStatus(
  trackingId: number,
  status: string,
  mechanicId?: number
): Promise<any | null> {
  try {
    const client = await pool.connect();
    
    try {
      await client.query("BEGIN");

      let query: string;
      let values: any[];

      if (mechanicId) {
        query = `
          UPDATE tracking 
          SET status = $1, mechanic_id = $2, updated_at = NOW()
          WHERE tracking_id = $3
          RETURNING *
        `;
        values = [status, mechanicId, trackingId];
      } else {
        query = `
          UPDATE tracking 
          SET status = $1, updated_at = NOW()
          WHERE tracking_id = $2
          RETURNING *
        `;
        values = [status, trackingId];
      }

      const result = await client.query(query, values);
      await client.query("COMMIT");
      
      return result.rows[0] || null;
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  } catch (error) {
    console.error("Error updating tracking status:", error);
    return null;
  }
}

/**
 * Cancel latest requesting tracking for a customer (admin/customer cancel).
 * This fixes "still shows as requesting" in admin after cancel.
 */
export async function cancelLatestRequestingTracking(
  customerId: number,
  trackingId?: number | null
): Promise<any | null> {
  try {
    const idResult = trackingId
      ? { rows: [{ tracking_id: trackingId }] }
      : await pool.query(
          `SELECT tracking_id
           FROM tracking
           WHERE customer_id = $1
             AND status = 'requesting'
           ORDER BY created_at DESC
           LIMIT 1`,
          [customerId]
        );

    const id = idResult.rows?.[0]?.tracking_id;
    if (!id) return null;

    const result = await pool.query(
      `UPDATE tracking
       SET status = 'Cancelled', updated_at = NOW()
       WHERE tracking_id = $1
       RETURNING *`,
      [id]
    );
    return result.rows[0] || null;
  } catch (error) {
    console.error("Error cancelling requesting tracking:", error);
    return null;
  }
}

/**
 * Create rescue payment record
 */
export async function createRescuePayment(
  trackingId: number,
  customerId: number,
  mechanicId: number,
  rescueFee: number = 0
): Promise<any | null> {
  try {
    const client = await pool.connect();
    
    try {
      await client.query("BEGIN");

      // Check if rescue_payment already exists for this tracking_id
      const checkQuery = `
        SELECT * FROM rescue_payments 
        WHERE tracking_id = $1
      `;
      const checkResult = await client.query(checkQuery, [trackingId]);

      if (checkResult.rows.length > 0) {
        // Already exists, return existing record
        await client.query("COMMIT");
        return checkResult.rows[0];
      }

      // Create new rescue payment
      const insertQuery = `
        INSERT INTO rescue_payments (
          tracking_id, customer_id, mechanic_id, rescue_fee, payment_status
        ) VALUES ($1, $2, $3, $4, $5)
        RETURNING *
      `;
      const values = [trackingId, customerId, mechanicId, rescueFee, "unpaid"];
      const result = await client.query(insertQuery, values);
      
      await client.query("COMMIT");
      return result.rows[0] || null;
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  } catch (error) {
    console.error("Error creating rescue payment:", error);
    return null;
  }
}



export async function updateRescuePayment(data: {
  tracking_id: number;
  rescue_fee: number;
  service_fee: number;      // ✅ dagdag
  payment_method: string;
  payment_status: string;
}): Promise<any | null> {
  try {
    const query = `
      UPDATE rescue_payments
      SET rescue_fee = $1,
          service_fee = $2,
          payment_method = $3,
          payment_status = $4,
          paid_at = NOW()
      WHERE tracking_id = $5
      RETURNING *
    `;
    const result = await pool.query(query, [
      data.rescue_fee,
      data.service_fee,      // ✅
      data.payment_method,
      data.payment_status,
      data.tracking_id,
    ]);
    return result.rows[0] || null;
  } catch (error) {
    console.error("Error updating rescue payment:", error);
    return null;
  }
}

/**
 * Update tracking location
 */
export async function updateTrackingLocation(
  trackingId: number,
  mechanicLat?: number,
  mechanicLong?: number,
  customerLat?: number,
  customerLong?: number
): Promise<any | null> {
  try {
    const updates: string[] = [];
    const values: any[] = [];
    let paramCount = 1;

    if (mechanicLat !== undefined) {
      updates.push(`mechanic_lat = $${paramCount++}`);
      values.push(mechanicLat);
    }
    if (mechanicLong !== undefined) {
      updates.push(`mechanic_long = $${paramCount++}`);
      values.push(mechanicLong);
    }
    if (customerLat !== undefined) {
      updates.push(`customer_lat = $${paramCount++}`);
      values.push(customerLat);
    }
    if (customerLong !== undefined) {
      updates.push(`customer_long = $${paramCount++}`);
      values.push(customerLong);
    }

    if (updates.length === 0) return null;

    updates.push(`updated_at = NOW()`);
    values.push(trackingId);

    const query = `
      UPDATE tracking 
      SET ${updates.join(", ")}
      WHERE tracking_id = $${paramCount}
      RETURNING *
    `;

    const result = await pool.query(query, values);
    return result.rows[0] || null;
  } catch (error) {
    console.error("Error updating tracking location:", error);
    return null;
  }
}

export async function getActiveTrackingByCustomerId(customerId: number): Promise<any | null> {
  try {
    const result = await pool.query(
      `SELECT * FROM tracking
       WHERE customer_id = $1
       AND status IN ('en route', 'arrived')
       ORDER BY created_at DESC
       LIMIT 1`,
      [customerId]
    );
    return result.rows[0] || null;
  } catch (error) {
    console.error("Error getting active tracking by customer_id:", error);
    return null;
  }
}

export async function getMechanicInfo(mechanicId: number): Promise<any | null> {
  try {
    const result = await pool.query(
      `SELECT u.user_id, u.firstname, u.lastname, u.phone
       FROM users u WHERE u.user_id = $1`,
      [mechanicId]
    );
    return result.rows[0] || null;
  } catch (error) {
    return null;
  }
}

/**
 * Get all trackings with status = 'requesting' (need rescue) for admin dashboard
 */
export async function getNeedRescueTrackings(): Promise<any[]> {
  try {
    const result = await pool.query(
      `SELECT t.tracking_id, t.customer_id, t.customer_lat, t.customer_long,
              t.problem_description, t.problem_type, t.vehicle_type, t.vehicle_unit,
              t.problem_image_url, t.status, t.created_at,
              u.firstname AS customer_firstname, u.lastname AS customer_lastname,
              u.phone AS customer_phone
       FROM tracking t
       LEFT JOIN users u ON t.customer_id = u.user_id
       WHERE t.status = 'requesting'
       ORDER BY t.created_at DESC`
    );
    return result.rows || [];
  } catch (error) {
    console.error("Error getting need-rescue trackings:", error);
    return [];
  }
}

/**
 * Get active jobs (en route / arrived) for admin — mechanic & customer going to each other
 */
export async function getActiveJobsForAdmin(): Promise<any[]> {
  try {
    const result = await pool.query(
      `SELECT t.tracking_id, t.customer_id, t.mechanic_id,
              t.customer_lat, t.customer_long, t.mechanic_lat, t.mechanic_long,
              t.status, t.problem_description, t.problem_type, t.vehicle_type, t.vehicle_unit,
              t.created_at, t.updated_at,
              c.firstname AS customer_firstname, c.lastname AS customer_lastname, c.phone AS customer_phone,
              m.firstname AS mechanic_firstname, m.lastname AS mechanic_lastname, m.phone AS mechanic_phone
       FROM tracking t
       LEFT JOIN users c ON t.customer_id = c.user_id
       LEFT JOIN users m ON t.mechanic_id = m.user_id
       WHERE t.status IN ('en route', 'arrived')
       ORDER BY t.updated_at DESC`
    );
    return result.rows || [];
  } catch (error) {
    console.error("Error getting active jobs for admin:", error);
    return [];
  }
}

/**
 * Get recent rescues (all statuses) for admin — previous rescued & other stuff
 */
export async function getRecentRescuesForAdmin(limit: number = 50): Promise<any[]> {
  try {
    const result = await pool.query(
      `SELECT t.tracking_id, t.customer_id, t.mechanic_id,
              t.customer_lat, t.customer_long, t.mechanic_lat, t.mechanic_long,
              t.status, t.problem_description, t.problem_type, t.vehicle_type, t.vehicle_unit,
              t.problem_image_url, t.created_at, t.updated_at,
              c.firstname AS customer_firstname, c.lastname AS customer_lastname, c.phone AS customer_phone,
              m.firstname AS mechanic_firstname, m.lastname AS mechanic_lastname, m.phone AS mechanic_phone,
              rp.rescue_fee, rp.service_fee, rp.payment_status
       FROM tracking t
       LEFT JOIN users c ON t.customer_id = c.user_id
       LEFT JOIN users m ON t.mechanic_id = m.user_id
       LEFT JOIN rescue_payments rp ON t.tracking_id = rp.tracking_id
       ORDER BY t.updated_at DESC
       LIMIT $1`,
      [limit]
    );
    return result.rows || [];
  } catch (error) {
    console.error("Error getting recent rescues for admin:", error);
    return [];
  }
}

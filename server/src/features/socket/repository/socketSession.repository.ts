import { pool } from "../../../config/db";
import { SocketUser } from "../socket.interface";

// Save socket session to database (optional - for persistence)
// For now, we'll keep in-memory but with proper structure
// You can uncomment database code when you create socket_sessions table

export async function saveSocketSession(session: SocketUser): Promise<void> {
  try {
    const query = `
      INSERT INTO socket_sessions (user_id, socket_id, role, lat, lng, connected_at, last_activity)
      VALUES ($1, $2, $3, $4, $5, $6, NOW())
      ON CONFLICT (socket_id) DO UPDATE
      SET last_activity = NOW(),
          lat = EXCLUDED.lat,
          lng = EXCLUDED.lng
    `;
    await pool.query(query, [
      session.userId,
      session.socketId,
      session.role,
      session.lat || null,
      session.lng || null,
      session.connectedAt,
    ]);
  } catch (error) {
    console.error("Error saving socket session to database:", error);
    // Continue even if DB fails (graceful degradation)
  }
}

export async function removeSocketSession(socketId: string): Promise<void> {
  try {
    const query = `DELETE FROM socket_sessions WHERE socket_id = $1`;
    await pool.query(query, [socketId]);
  } catch (error) {
    console.error("Error removing socket session from database:", error);
    // Continue even if DB fails (graceful degradation)
  }
}

export async function getActiveMechanics(): Promise<any[]> {
  try {
    const query = `
      SELECT * FROM socket_sessions 
      WHERE role = 'mechanic' 
      AND last_activity > NOW() - INTERVAL '5 minutes'
    `;
    const result = await pool.query(query);
    return result.rows;
  } catch (error) {
    console.error("Error getting active mechanics from database:", error);
    return [];
  }
}

/** For admin: active mechanics with user info (name, phone) */
export async function getActiveMechanicsWithUserInfo(): Promise<any[]> {
  try {
    const query = `
      SELECT s.user_id, s.socket_id, s.lat, s.lng, s.connected_at, s.last_activity,
             u.firstname, u.lastname, u.phone,
             mu.specialty, mu.availability
      FROM socket_sessions s
      LEFT JOIN users u ON s.user_id = u.user_id
      LEFT JOIN mechanics_users mu ON s.user_id = mu.user_id
      WHERE s.role = 'mechanic'
        AND s.last_activity > NOW() - INTERVAL '5 minutes'
      ORDER BY s.last_activity DESC
    `;
    const result = await pool.query(query);
    return result.rows || [];
  } catch (error) {
    console.error("Error getting active mechanics with user info:", error);
    return [];
  }
}

export async function getCustomerSession(customerId: string): Promise<any | null> {
  try {
    const query = `
      SELECT * FROM socket_sessions 
      WHERE user_id = $1 AND role = 'customer'
      ORDER BY last_activity DESC
      LIMIT 1
    `;
    const result = await pool.query(query, [customerId]);
    return result.rows[0] || null;
  } catch (error) {
    console.error("Error getting customer session from database:", error);
    return null;
  }
}


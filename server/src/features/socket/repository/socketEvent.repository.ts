import { pool } from "../../../config/db";

// Log socket events for debugging/monitoring (optional)
export async function logSocketEvent(
  socketId: string,
  userId: number | null,
  eventName: string,
  eventData: any
): Promise<void> {
  try {
    const query = `
      INSERT INTO socket_events_log (socket_id, user_id, event_name, event_data)
      VALUES ($1, $2, $3, $4)
    `;
    await pool.query(query, [
      socketId,
      userId,
      eventName,
      JSON.stringify(eventData),
    ]);
    
    // Also console log for immediate debugging
    console.log(`📝 Socket Event: ${eventName}`, { socketId, userId, eventData });
  } catch (error) {
    // Log error but don't fail the operation
    console.error("Error logging socket event to database:", error);
    // Still console log even if DB fails
    console.log(`📝 Socket Event: ${eventName}`, { socketId, userId, eventData });
  }
}


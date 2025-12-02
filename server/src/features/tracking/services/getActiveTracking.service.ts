// import { pool } from "../../../config/db";

// export async function getActiveTrackingSessions(): Promise<any[]> {
//   try {
//     const query = `
//       SELECT 
//         t.tracking_id,
//         t.customer_id,
//         t.mechanic_id,
//         t.customer_lat,
//         t.customer_long,
//         t.mechanic_lat,
//         t.mechanic_long,
//         t.status,
//         t.problem_description,
//         t.created_at,
//         t.updated_at,
//         c.firstname as customer_firstname,
//         c.lastname as customer_lastname,
//         c.phone as customer_phone,
//         m.firstname as mechanic_firstname,
//         m.lastname as mechanic_lastname,
//         m.phone as mechanic_phone,
//         mu.specialty as mechanic_specialty
//       FROM tracking t
//       LEFT JOIN users c ON t.customer_id = c.user_id
//       LEFT JOIN users m ON t.mechanic_id = m.user_id
//       LEFT JOIN mechanics_users mu ON t.mechanic_id = mu.user_id
//       WHERE t.status IN ('requesting', 'en route', 'arrived')
//       ORDER BY t.created_at DESC
//     `;
    
//     const result = await pool.query(query);
//     return result.rows;
//   } catch (error) {
//     console.error("Error getting active tracking sessions:", error);
//     throw error;
//   }
// }

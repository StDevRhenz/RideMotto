// call mo itong Pool para gumana in every route 
// import pool sa bawat route

import { Pool } from "pg";
import { DB_CONFIG } from "./db.config";

export const pool = new Pool(DB_CONFIG);

export async function connectDB() {
  try {
    const client = await pool.connect();
    console.log("Connected to Database ✔");
    client.release();
  } catch (error) {
    console.error("Database connection failed:", error);
    process.exit(1);
  }
}

import { pool } from "../../../config/db";
import bcrypt from "bcrypt";
import { IUser } from "../auth.interface";

// Find a user by email
export async function findUserByEmail(email: string): Promise<IUser | null> {
  const result = await pool.query("SELECT * FROM users WHERE email = $1", [email]);
  return result.rows[0] || null;
}

// Create new acc
export async function createUser(userData: {
  name: string;
  email: string;
  password: string;
  role: string;
  phone?: string;
  address?: string;
}) {
  const { name, email, password, role, phone, address } = userData;

  const result = await pool.query(
    `INSERT INTO users (name, email, password, role, phone, address)
     VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
    [name, email, password, role, phone, address]
  );

  return result.rows[0];
}

// Update users
export const updateUser = async (userId: number, updates: { name?: string; phone?: string; address?: string; password?: string; email?: string; image_url?: string; }) => {

  let hashedPassword;
  if (updates.password) {
    hashedPassword = await bcrypt.hash(updates.password, 10);
  }

  const newName = updates.name || undefined;
  const newPhone = updates.phone || undefined;
  const newAddress = updates.address || undefined;
  const newEmail = updates.email || undefined;
  const newImageUrl = updates.image_url || undefined;

  const result = await pool.query(
    `UPDATE users
     SET name = COALESCE($1, name),
         phone = COALESCE($2, phone),
         address = COALESCE($3, address),
         password = COALESCE($4, password),
         email = COALESCE($5, email),
         image_url = COALESCE($6, image_url)
     WHERE user_id = $7
     RETURNING *`,
    [newName, newPhone, newAddress, hashedPassword, newEmail, newImageUrl, userId]
  );

  return result.rows[0];
};


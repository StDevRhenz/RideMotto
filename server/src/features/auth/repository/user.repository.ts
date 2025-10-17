import { pool } from "../../../config/db";
import bcrypt from "bcrypt";
import { IUser, IRegisterRequest, IUpdateUserRequest } from "../auth.interface";

// Find a user by email
export async function findUserByEmail(email: string): Promise<IUser | null> {
  const result = await pool.query("SELECT * FROM users WHERE email = $1", [email]);
  return result.rows[0] || null;
}

// Find a user by ID
export async function findUserById(userId: number): Promise<IUser | null> {
  const result = await pool.query("SELECT * FROM users WHERE user_id = $1", [userId]);
  return result.rows[0] || null;
}

// Create new acc
export async function createUser(userData: IRegisterRequest): Promise<IUser> {
  const { name, email, password, role, phone, address } = userData;

  const result = await pool.query(
    `INSERT INTO users (name, email, password, role, phone, address)
     VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
    [name, email, password, role, phone, address]
  );

  return result.rows[0];
}

// Update users
export const updateUser = async (userId: number, updates: IUpdateUserRequest) => {


  const newName = updates.name || undefined;
  const newPhone = updates.phone || undefined;
  const newPassword = updates.password || undefined;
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
    [newName, newPhone, newAddress, newPassword, newEmail, newImageUrl, userId]
  );

  return result.rows[0];
};


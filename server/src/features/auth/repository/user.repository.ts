import { pool } from "../../../config/db";
import { IUser, IRegisterRequest, IUpdateUserRequest, IRegisterResponse } from "../auth.interface";

// Find a user by email
export async function findUserByEmail(email: string): Promise<IUser | null> {
  const result = await pool.query("SELECT * FROM users WHERE email = $1", [email]);
  console.log(`FINDRESULT: ${JSON.stringify(result.rows[0])}`);
  return result.rows[0] || null;
}

// Find a user by ID
export async function findUserById(userId: number): Promise<IUser | null> {
  const result = await pool.query("SELECT * FROM users WHERE user_id = $1", [userId]);
  return result.rows[0] || null;
}

// Create new acc
export async function createUser(userData: IRegisterRequest): Promise<IRegisterResponse> {
  const { firstname, lastname, email, password, role, phone, address, 
    specialty //for the future registration of mechanics in admin side
  } = userData;

  const userInsertQuery = `
    INSERT INTO users (firstname, lastname, email, password, role, phone, address)
    VALUES ($1, $2, $3, $4, $5, $6, $7)
    RETURNING *`;

  const userValues = [firstname, lastname, email, password, role, phone, address];
  const userResult = await pool.query(userInsertQuery, userValues);
  const newUser = userResult.rows[0];

  return {
    user: {
        user_id: newUser.user_id,
        firstname: newUser.firstname,
        lastname: newUser.lastname,
        email: newUser.email,
        role: newUser.role,
        phone: newUser.phone,
        address: newUser.address,
        image_url: newUser.image_url,
        specialty: specialty, //for the future registration of mechanics in admin side
      token: "", // temporary (you can assign later in register)
      refreshToken: "" // same here
    },
    message: "User created successfully",
  };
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

// Update OTP and expiry
export const updateUserOTP = async (email: string, otp: string, expiry: Date) => {
  const result = await pool.query(
    `UPDATE users
    SET otp = $1,
        otp_expiry = $2
        WHERE email = $3
        RETURNING *`,
    [otp, expiry, email]
  );
  return result.rows[0];
}

export const updateUserPassword = async (email: string, newPassword: string) => {
  const result = await pool.query(
    `UPDATE users
    SET password = $1
    WHERE email = $2
    RETURNING *`,
    [newPassword, email]
  );
  return result.rows[0];
}
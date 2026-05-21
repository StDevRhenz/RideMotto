import { pool } from "../../../config/db";
import { IUser, IRegisterRequest, IUpdateUserRequest, IRegisterResponse, IHistoryResponse } from "../auth.interface";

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

export async function getUserCountByRole(role: IUser['role']): Promise<number> {
  const result = await pool.query(
    "SELECT COUNT(*)::int AS count FROM users WHERE role = $1",
    [role]
  );

  return result.rows[0]?.count ?? 0;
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

  if (role === 'mechanic') {
    try {
      await pool.query(
        `INSERT INTO mechanics_users (user_id, specialty)
         VALUES ($1, $2)
         ON CONFLICT (user_id) DO NOTHING`,
        [newUser.user_id, specialty || null]
      );
    } catch (err) {
      console.error('Failed to insert mechanics_users row:', err);
    }
  }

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
        specialty: specialty, 
      token: "",
      refreshToken: ""
    },
    message: "User created successfully",
  };
}

// Update users
export const updateUser = async (userId: number, updates: IUpdateUserRequest) => {

  const newfirstName = updates.firstname || undefined;
  const newlastName = updates.lastname || undefined;
  const newPhone = updates.phone !== undefined ? updates.phone : undefined;
  const newPassword = updates.password || undefined;
  const newAddress = updates.address !== undefined ? updates.address : undefined; //optional nlang ang paglagay ng address, kaya dapat ma-update to kahit empty string
  const newEmail = updates.email || undefined;
  const newImageUrl = updates.image_url || undefined;
  const newRole = updates.role || undefined;

  const result = await pool.query(
    `UPDATE users
     SET firstname = COALESCE($1, firstname),
       lastname = COALESCE($2, lastname),
       phone = COALESCE($3, phone),
       address = COALESCE($4, address),
       password = COALESCE($5, password),
       email = COALESCE($6, email),
       image_url = COALESCE($7, image_url),
       role = COALESCE($8, role)
     WHERE user_id = $9
     RETURNING *`,
    [newfirstName, newlastName, newPhone, newAddress, newPassword, newEmail, newImageUrl, newRole, userId]
  );

  return result.rows[0];
};

// Upsert mechanic specialty
export const upsertMechanicSpecialty = async (userId: number, specialty: string | undefined) => {
  if (!specialty) return;
  await pool.query(
    `INSERT INTO mechanics_users (user_id, specialty)
     VALUES ($1, $2)
     ON CONFLICT (user_id) DO UPDATE SET specialty = EXCLUDED.specialty`,
    [userId, specialty]
  );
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

export const getHistorytoDb = async (user_id: number): Promise<IHistoryResponse> => {
  try {
    // Appointments
    const appointments = await pool.query(`
      SELECT 
        a.appointment_id AS id,
        CONCAT(s.name, ' with ', m.firstname, ' ', m.lastname) AS title,
        a.schedule_date AS date,
        sp.service_price AS amount,
        a.status AS status
      FROM appointments a
      JOIN services s ON a.service_id = s.service_id
      JOIN users m ON a.mechanic_id = m.user_id
      LEFT JOIN service_payments sp ON a.appointment_id = sp.appointment_id
      WHERE a.customer_id = $1 AND a.status = 'Completed'
    `, [user_id]);

    // Product Sales
    // const productSales = await pool.query(`
    //   SELECT 
    //     ps.sale_id AS id,
    //     CONCAT('Bought ', p.productname, ' x', ps.quantity) AS title,
    //     ps.sale_date AS date,
    //     ps.total_price AS amount,
    //     ps.payment_status AS status
    //   FROM product_sales ps
    //   JOIN products p ON ps.product_id = p.product_id
    //   WHERE ps.customer_id = $1
    // `, [user_id]);

    // Rescue Payments
    const rescuePayments = await pool.query(`
      SELECT 
        rp.rescue_payment_id AS id,
        CONCAT('Roadside Rescue by ', m.firstname, ' ', m.lastname) AS title,
        rp.paid_at AS date,
        rp.rescue_fee AS amount,
        rp.payment_status AS status
      FROM rescue_payments rp
      JOIN users m ON rp.mechanic_id = m.user_id
      WHERE rp.customer_id = $1
    `, [user_id]);

    const history = [
      ...appointments.rows,
      // ...productSales.rows,
      ...rescuePayments.rows
    ];

    history.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    return { success: true, data: history }; 
  } catch (error) {
    console.error("Error in getHistory:", error);
    return { success: false, error: "Failed to fetch history" };
  }
};


export const getUserById = async (user_id: number) => {
  const user = await pool.query(
    `SELECT u.*, m.specialty
     FROM users u
     LEFT JOIN mechanics_users m ON m.user_id = u.user_id
     WHERE u.user_id = $1`,
    [user_id]
  );
  return user.rows[0] || null;
};


export const getAllUserAccounts = async (): Promise<IUser[]> => {
  const users = await pool.query(
  `
  SELECT 
    u.user_id, 
    u.firstname, 
    u.lastname, 
    u.email, 
    u.role, 
    u.phone, 
    u.address, 
    u.image_url, 
    u.created_at,
    m.specialty,
    m.availability
  FROM users u
  LEFT JOIN mechanics_users m ON m.user_id = u.user_id
  ORDER BY u.created_at DESC
  `
  );
  return users.rows || [];
};


//ADMIN SIDE UPDATE USER (MECHANIC AND CUSTOMER)
export const updateUserRepository = async (data: any) => {
  const { user_id, role, firstname, lastname, email, phone, address, specialty, availability } = data;

  // Update users table
  const userFields: string[] = [];
  const userValues: any[] = [];
  let i = 1;

  if (firstname)  { userFields.push(`firstname = $${i++}`);  userValues.push(firstname); }
  if (lastname)   { userFields.push(`lastname = $${i++}`);   userValues.push(lastname); }
  if (email)      { userFields.push(`email = $${i++}`);      userValues.push(email); }
  if (phone)      { userFields.push(`phone = $${i++}`);      userValues.push(phone); }
  if (address)    { userFields.push(`address = $${i++}`);    userValues.push(address); }
  if (role)       { userFields.push(`role = $${i++}`);       userValues.push(role); }

  if (userFields.length > 0) {
    userValues.push(user_id);
    await pool.query(
      `UPDATE users SET ${userFields.join(', ')} WHERE user_id = $${i}`,
      userValues
    );
  }

  // Kung mechanic ang bagong role → INSERT sa mechanics_users
  if (role === 'mechanic') {
    await pool.query(
      `INSERT INTO mechanics_users (user_id, specialty, availability)
       VALUES ($1, '', 'available')
       ON CONFLICT (user_id) DO NOTHING`,
      [user_id]
    );
  }

  // Kung hindi mechanic → DELETE sa mechanics_users ← DITO ANG FIX
  if (role && role !== 'mechanic') {
    await pool.query(
      `DELETE FROM mechanics_users WHERE user_id = $1`,
      [user_id]
    );
  }

  // Update mechanics_users kung may specialty or availability
  if (specialty !== undefined || availability !== undefined) {
    const mechFields: string[] = [];
    const mechValues: any[] = [];
    let j = 1;

    if (specialty !== undefined)    { mechFields.push(`specialty = $${j++}`);    mechValues.push(specialty); }
    if (availability !== undefined) { mechFields.push(`availability = $${j++}`); mechValues.push(availability); }

    if (mechFields.length > 0) {
      mechValues.push(user_id);
      await pool.query(
        `UPDATE mechanics_users SET ${mechFields.join(', ')} WHERE user_id = $${j}`,
        mechValues
      );
    }
  }
};
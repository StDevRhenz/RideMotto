import { pool } from "../../../config/db";
import { 
  Appointment,
  ICreateAppointmentRequest,
  ICreateAppointmentResponse,
  IGetAllAppointmentsResponse,
  IRequestCancellationRequest,
  IRequestCancellationResponse,
  IUpdateAppointmentRequest,
  IUpdateAppointmentResponse,
  StoreUnavailableDate
  } from "../appointment.interface";



// export const createAppointmentRepository = async (
//   appointment: ICreateAppointmentRequest
// ): Promise<ICreateAppointmentResponse> => {

//   // Insert into appointments table
//   const appointmentQuery = `
//     INSERT INTO appointments 
//       (customer_id, service_id, mechanic_id, schedule_date, schedule_time, status)
//     VALUES 
//       ($1, $2, $3, $4, $5, $6)
//     RETURNING *;
//   `;

//   const appointmentValues = [
//     appointment.customer_id,
//     appointment.service_id,
//     appointment.mechanic_id || null,
//     appointment.schedule_date,
//     appointment.schedule_time,
//     appointment.status || "Pending",
//   ];

//   const appointmentResult = await pool.query(appointmentQuery, appointmentValues);
//   const createdAppointment = appointmentResult.rows[0];

//   // Insert into service_payments table
//   const paymentQuery = `
//     INSERT INTO service_payments
//       (appointment_id, customer_id, mechanic_id, service_price, payment_method, proof_image_url)
//     VALUES ($1, $2, $3, $4, $5, $6)
//     RETURNING *;
//   `;

//   const servicePriceQuery = `SELECT price FROM services WHERE service_id = $1`;
//   const priceResult = await pool.query(servicePriceQuery, [appointment.service_id]);
//   const servicePrice = priceResult.rows[0]?.price || 0;

//   await pool.query(paymentQuery, [
//     createdAppointment.appointment_id,
//     appointment.customer_id,
//     appointment.mechanic_id || null,
//     servicePrice,
//     appointment.payment_method || "None",
//     appointment.proof_image_url || null,
//   ]);

//   return createdAppointment;
// };

export const createAppointmentRepository = async (
  appointment: ICreateAppointmentRequest
): Promise<ICreateAppointmentResponse> => {

  const appointmentQuery = `
    INSERT INTO appointments 
      (customer_id, mechanic_id, schedule_date, schedule_time, status)
    VALUES 
      ($1, $2, $3, $4, $5)
    RETURNING *;
  `;
  const appointmentValues = [
    appointment.customer_id,
    appointment.mechanic_id || null,
    appointment.schedule_date,
    appointment.schedule_time,
    appointment.status || "Pending",
  ];

  const appointmentResult = await pool.query(appointmentQuery, appointmentValues);
  const createdAppointment = appointmentResult.rows[0];


  for (const s of appointment.services) {
    await pool.query(
      `INSERT INTO appointment_services (appointment_id, service_id, price) VALUES ($1, $2, $3)`,
      [createdAppointment.appointment_id, s.service_id, s.price]
    );
  }

  const totalPrice = appointment.services.reduce((acc, s) => acc + s.price, 0);
  await pool.query(
    `INSERT INTO service_payments
      (appointment_id, customer_id, mechanic_id, service_price, payment_method, proof_image_url)
      VALUES ($1, $2, $3, $4, $5, $6)`,
    [
      createdAppointment.appointment_id,
      appointment.customer_id,
      appointment.mechanic_id || null,
      totalPrice,
      appointment.payment_method || "None",
      appointment.proof_image_url || null
    ]
  );

  return createdAppointment;
};


// export const getAllAppointmentByCustomerId = async (customer_id: number) => {
//   try {
//     const result = await pool.query(
//       `SELECT a.appointment_id,
//               a.customer_id,
//               a.service_id,
//               s.name AS service_name,
//               s.description AS service_description,
//               s.price AS service_price,
//               s.image_url AS service_image_url,
//               a.mechanic_id,
//               u.firstname AS mechanic_firstname,
//               u.lastname AS mechanic_lastname,
//               a.schedule_date,
//               a.schedule_time,
//               a.status,
//               a.created_at,
//               a.updated_at
//        FROM appointments a
//        LEFT JOIN services s ON a.service_id = s.service_id
//        LEFT JOIN users u ON a.mechanic_id = u.user_id
//        WHERE a.customer_id = $1
//        ORDER BY a.schedule_date DESC`,
//       [customer_id]
//     );

//     return result.rows;
//   } catch (error) {
//     throw error;
//   }
// };

const TIME_SLOTS = [
  "08:00:00", "09:00:00", "10:00:00", "11:00:00",
  "12:00:00", "13:00:00", "14:00:00", "15:00:00",
  "16:00:00", "17:00:00", "18:00:00", "19:00:00",
  "20:00:00",
];

const MAX_PER_SLOT = 3;

export const getAvailableAppointmentsRepository = async (date: string) => {
  // Kunin lahat ng booked appointments sa given date na hindi cancelled/failed
  const result = await pool.query(
    `SELECT schedule_time, COUNT(*) as count
     FROM appointments
     WHERE schedule_date = $1
       AND status NOT IN ('Cancelled', 'Failed')
     GROUP BY schedule_time`,
    [date]
  );

  // Map to { "08:00:00": 2, "09:00:00": 1, ... }
  const bookedCounts: Record<string, number> = {};
  for (const row of result.rows) {
    // normalize — DB returns "08:00:00"
    bookedCounts[row.schedule_time] = parseInt(row.count, 10);
  }

  return { bookedCounts, TIME_SLOTS, MAX_PER_SLOT };
};


export const getAllAppointmentByCustomerId = async (customer_id: number) => {
  try {
    const result = await pool.query(
      `SELECT
        a.appointment_id,
        a.customer_id,
        json_agg(
          json_build_object(
            'service_id',   aps.service_id,
            'name',         s.name,
            'description',  s.description,
            'price',        aps.price,
            'image_url',    s.image_url
          ) ORDER BY aps.appointment_service_id
        ) AS services,
        MIN(s.name)         AS service_name,
        MIN(s.description)  AS service_description,
        SUM(aps.price)      AS service_price,
        MIN(s.image_url)    AS service_image_url,
        a.mechanic_id,
        u.firstname         AS mechanic_firstname,
        u.lastname          AS mechanic_lastname,
        a.schedule_date,
        a.schedule_time,
        a.status,
        sp.payment_id,
        sp.payment_method,
        sp.payment_status,
        sp.proof_image_url,
        sp.paid_at,
        a.created_at,
        a.updated_at
      FROM appointments a
      LEFT JOIN appointment_services aps ON a.appointment_id = aps.appointment_id
      LEFT JOIN services s               ON aps.service_id = s.service_id
      LEFT JOIN users u                  ON a.mechanic_id = u.user_id
      LEFT JOIN service_payments sp      ON a.appointment_id = sp.appointment_id
      WHERE a.customer_id = $1
      GROUP BY
        a.appointment_id,
        a.customer_id,
        a.mechanic_id,
        u.firstname,
        u.lastname,
        a.schedule_date,
        a.schedule_time,
        a.status,
        sp.payment_id,
        sp.payment_method,
        sp.payment_status,
        sp.proof_image_url,
        sp.paid_at,
        a.created_at,
        a.updated_at
      ORDER BY a.created_at DESC`,
      [customer_id]
    );

    return result.rows;
  } catch (error) {
    throw error;
  }
};



export const requestCancellationRepository = async (data: IRequestCancellationRequest): Promise<IRequestCancellationResponse> => {
  try {
    const checkQuery = `
      SELECT appointment_id FROM appointments
      WHERE appointment_id = $1
        AND customer_id = $2
        AND status NOT IN ('Cancelled', 'Completed', 'Requesting Cancellation');
    `;

    const checkResult = await pool.query(checkQuery, [data.appointment_id, data.customer_id]);

    if (checkResult.rowCount === 0) {
      return {
        error: "Appointment not found, already cancelled, or not owned by this customer",
      };
    }

    const updateQuery = `
      UPDATE appointments
      SET status = 'Requesting Cancellation', updated_at = NOW()
      WHERE appointment_id = $1
      RETURNING *;
    `;

    const result = await pool.query(updateQuery, [data.appointment_id]);

    return { message: "Cancellation request submitted" };
  } catch (error: any) {
    console.error("Database Error:", error.message);
    throw new Error(`Error cancelling appointment: ${error.message}`);
  }
};


export const updateAppointmentRepository = async (appointmentData: IUpdateAppointmentRequest): Promise<IUpdateAppointmentResponse> => {
  try {
    const hasMechanicId = Object.prototype.hasOwnProperty.call(appointmentData, "mechanic_id");

    const query = `
      WITH updated_appointment AS (
        UPDATE appointments
        SET
          mechanic_id   = CASE WHEN $1::boolean THEN $2::int ELSE mechanic_id END,
          customer_id   = COALESCE($3, customer_id),
          schedule_date = COALESCE($4, schedule_date),
          schedule_time = COALESCE($5, schedule_time),
          status        = COALESCE($6, status),
          updated_at    = NOW()
        WHERE appointment_id = $7
        RETURNING *
      ),
      updated_payment AS (
        UPDATE service_payments
        SET
          payment_status = COALESCE($8, payment_status)
        WHERE appointment_id = $7
        RETURNING appointment_id
      )
      SELECT
        ua.*,
        sp.payment_status
      FROM updated_appointment ua
      LEFT JOIN updated_payment up ON up.appointment_id = ua.appointment_id
      LEFT JOIN service_payments sp ON sp.appointment_id = ua.appointment_id
      LIMIT 1;
    `;

    const values = [
      hasMechanicId,
      appointmentData.mechanic_id ?? null,
      appointmentData.customer_id   ?? null,
      appointmentData.schedule_date ?? null,
      appointmentData.schedule_time ?? null,
      appointmentData.status        ?? null,
      appointmentData.appointment_id,
      appointmentData.payment_status ?? null,
    ];

    const result = await pool.query(query, values);

    if (!result.rows[0]) {
      throw new Error("Appointment not found");
    }

    return result.rows[0];
  } catch (error: any) {
    console.error("Database Error:", error.message);
    throw new Error(`Error updating appointment: ${error.message}`);
  }
};

//mechanic get all appointments assigned to them keyan
export const getAllAppointmentsRepository = async (): Promise<Appointment[]> => {
  try {
    const result = await pool.query(`
      SELECT 
        a.appointment_id,
        a.schedule_date,
        a.schedule_time,
        a.status,
        a.created_at,
        a.updated_at,
        c.user_id     AS customer_id,
        c.firstname   AS customer_firstname,
        c.lastname    AS customer_lastname,
        m.user_id     AS mechanic_id,
        m.firstname   AS mechanic_firstname,
        m.lastname    AS mechanic_lastname,
        COALESCE(
          JSON_AGG(
            JSON_BUILD_OBJECT(
              'appointment_service_id', aps.appointment_service_id,
              'service_id',             s.service_id,
              'service_name',           s.name,
              'service_description',    s.description,
              'price',                  aps.price,
              'service_image_url',      s.image_url
            )
          ) FILTER (WHERE aps.appointment_service_id IS NOT NULL),
          '[]'
        ) AS services,
        COALESCE(SUM(aps.price), 0) AS total_price,
        -- payment fields
        sp.payment_id,
        sp.payment_method,
        sp.payment_status,
        sp.service_price,
        sp.proof_image_url,
        sp.paid_at
      FROM appointments a
      LEFT JOIN users c                  ON a.customer_id  = c.user_id
      LEFT JOIN users m                  ON a.mechanic_id  = m.user_id
      LEFT JOIN appointment_services aps ON a.appointment_id = aps.appointment_id
      LEFT JOIN services s               ON aps.service_id = s.service_id
      LEFT JOIN service_payments sp      ON a.appointment_id = sp.appointment_id
      GROUP BY
        a.appointment_id,
        c.user_id, c.firstname, c.lastname,
        m.user_id, m.firstname, m.lastname,
        sp.payment_id, sp.payment_method, sp.payment_status,
        sp.service_price, sp.proof_image_url, sp.paid_at
    `);

    return result.rows;
  } catch (error: any) {
    console.error("Database Error:", error.message);
    return [];
  }
};
      
export const getMechanicHistoryRepository = async (mechanic_id: string): Promise<Appointment[]> => {
  const result = await pool.query(`
    SELECT 
      a.appointment_id,
      a.customer_id,
      a.mechanic_id,
      a.schedule_date,
      a.schedule_time,
      a.status,
      a.created_at,
      a.updated_at,
      u_customer.firstname  AS customer_firstname,
      u_customer.lastname   AS customer_lastname,
      STRING_AGG(s.name, ', ') AS service_name
    FROM appointments a
    LEFT JOIN users u_customer ON a.customer_id = u_customer.user_id
    LEFT JOIN appointment_services aps ON a.appointment_id = aps.appointment_id
    LEFT JOIN services s ON aps.service_id = s.service_id
    WHERE a.mechanic_id = $1
      AND a.status IN ('Completed', 'Cancelled', 'Missed')  -- ← history statuses lang
    GROUP BY 
      a.appointment_id,
      a.schedule_date,
      a.schedule_time,
      a.status,
      a.created_at,
      a.updated_at,
      a.customer_id,
      a.mechanic_id,
      u_customer.firstname,
      u_customer.lastname
    ORDER BY a.schedule_date DESC;
  `, [mechanic_id]);

  return result.rows;
};

export const getMechanicReservationsRepository = async (mechanic_id: string): Promise<Appointment[]> => {
  const result = await pool.query(`
    SELECT 
      a.appointment_id,
      a.customer_id,
      a.mechanic_id,
      a.schedule_date,
      a.schedule_time,
      a.status,
      a.created_at,
      a.updated_at,
      u_customer.firstname  AS customer_firstname,
      u_customer.lastname   AS customer_lastname,
      STRING_AGG(s.name, ', ') AS service_name
    FROM appointments a
    LEFT JOIN users u_customer ON a.customer_id = u_customer.user_id
    LEFT JOIN appointment_services aps ON a.appointment_id = aps.appointment_id
    LEFT JOIN services s ON aps.service_id = s.service_id
    WHERE (a.mechanic_id = $1 OR a.mechanic_id IS NULL)  -- ← dito ang pagbabago
      AND a.status IN ('Confirmed', 'Ongoing')
    GROUP BY 
      a.appointment_id,
      a.schedule_date,
      a.schedule_time,
      a.status,
      a.created_at,
      a.updated_at,
      a.customer_id,
      a.mechanic_id,
      u_customer.firstname,
      u_customer.lastname
    ORDER BY a.schedule_date ASC;
  `, [mechanic_id]);

  return result.rows;
};

export const getUnavailableDatesRepository = async (): Promise<StoreUnavailableDate[]> => {
  const query = `
    SELECT * FROM store_unavailable_dates
    ORDER BY start_date ASC;
  `;

  const result = await pool.query<StoreUnavailableDate>(query);
  return result.rows;
};

export const createUnavailableDateRepository = async (start_date: string, end_date: string, reason: string): Promise<StoreUnavailableDate> => {
  const query = `
    INSERT INTO store_unavailable_dates (start_date, end_date, reason)
    VALUES ($1, $2, $3)
    RETURNING *;
  `;
  const result = await pool.query<StoreUnavailableDate>(query, [start_date, end_date, reason]);
  return result.rows[0];
};

export const checkOverlapDatesRepository = async (start_date: string, end_date: string): Promise<StoreUnavailableDate[]> => {
  const query = `
    SELECT * FROM store_unavailable_dates
    WHERE start_date <= $2 AND end_date >= $1
  `;
  const result = await pool.query<StoreUnavailableDate>(query, [start_date, end_date]);
  return result.rows;
};

export const deleteUnavailableDateRepository = async (id: number) => {
  const query = `DELETE FROM store_unavailable_dates WHERE id = $1 RETURNING *;`;
  const result = await pool.query(query, [id]);
  return result.rows[0];
};

export const updateUnavailableDateRepository = async (id: number, start_date: string, end_date: string, reason: string) => {
  const query = `
    UPDATE store_unavailable_dates
    SET start_date = $1, end_date = $2, reason = $3
    WHERE id = $4
    RETURNING *;
  `;
  const result = await pool.query(query, [start_date, end_date, reason, id]);
  return result.rows[0];
};
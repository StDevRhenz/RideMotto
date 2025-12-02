
import React, { useEffect, useState } from 'react';
import { getAllAppointments, updateAppointment } from '../services/appointmentService';

interface Appointment {
  appointment_id: number;
  customer_firstname?: string;
  customer_lastname?: string;
  mechanic_firstname?: string;
  mechanic_lastname?: string;
  schedule_date?: string;
  schedule_time?: string;
  service_name?: string;
  status?: string;
  amount?: number;
}

const BookingTables: React.FC = () => {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await getAllAppointments();
        console.log("Raw response:", response);

        const data = Array.isArray(response?.appointment)
          ? response.appointment
          : [];

        setAppointments(data);
      } catch (err) {
        console.error("Error fetching appointments:", err);
        setError("Failed to load appointments.");
      }
    };

    fetchData();
  }, []);

  const formatDate = (dateStr?: string) =>
    dateStr
      ? new Date(dateStr).toLocaleDateString("en-PH", {
          year: "numeric",
          month: "short",
          day: "numeric",
        })
      : "—";

  const formatTime = (timeStr?: string) => {
    if (!timeStr) return "—";
    try {
      const [hours, minutes] = timeStr.split(":");
      const date = new Date();
      date.setHours(parseInt(hours, 10));
      date.setMinutes(parseInt(minutes, 10));
      return date.toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
      });
    } catch {
      return timeStr;
    }
  };

  const statusDropdown = (
  appt: Appointment,
  options: string[],
  key: string
) => (
  <select
    value={appt.status ?? options[0]}
    className="status-dropdown"
    key={`status-${key}`}
    onChange={async (e) => {
      const newStatus = e.target.value;

      // Optimistically update local state
      setAppointments(prev =>
        prev.map(a =>
          a.appointment_id === appt.appointment_id ? { ...a, status: newStatus } : a
        )
      );

      try {
        await updateAppointment(appt.appointment_id, newStatus);
        // If backend succeeds, state is already updated
      } catch (err) {
        console.error("Failed to update status:", err);
        alert("Error updating status");

        //  Roll back if backend fails
        setAppointments(prev =>
          prev.map(a =>
            a.appointment_id === appt.appointment_id ? { ...a, status: appt.status } : a
          )
        );
      }
    }}
  >
    {options.map(opt => (
      <option key={opt} value={opt}>{opt}</option>
    ))}
  </select>
);

  //  Pending table includes both Pending and Requesting Cancellation
  const pending = appointments.filter(
    a => a.status === "Pending" || a.status === "Requesting Cancellation"
  );
  const ongoing = appointments.filter(
  (a) => a.status === 'Ongoing' || a.status === 'Confirmed'
  );

  if (error) return <p className="error-message">{error}</p>;
  if (!appointments || appointments.length === 0) return <p className="loading-message">Loading or no appointments found.</p>;

  return (
    <div className="booking-container">
      <h2> Pending Bookings</h2>
      <table className="booking-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Customer</th>
            <th>Service</th>
            <th>Mechanic</th>
            <th>Date</th>
            <th>Time</th>
            <th>Status</th>
            <th>Amount</th>
          </tr>
        </thead>
        <tbody>
          {pending.map((appt, index) => (
            <tr key={`pending-${index}`}>
              <td>{appt.appointment_id ?? "—"}</td>
              <td>{appt.customer_firstname ?? "Unknown"} {appt.customer_lastname ?? ""}</td>
              <td>{appt.service_name ?? "—"}</td>
              <td>{appt.mechanic_firstname ?? "—"} {appt.mechanic_lastname ?? ""}</td>
              <td>{formatDate(appt.schedule_date)}</td>
              <td>{formatTime(appt.schedule_time)}</td>
              <td>
                {statusDropdown(
                  appt,
                  ["Pending", "Requesting Cancellation", "Cancelled", "Confirmed", "Missed", "Ongoing"],
                  `pending-${index}`
                )}
              </td>
              <td>{appt.amount ? `₱${appt.amount}` : "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <h2> Ongoing Bookings</h2>
      <table className="booking-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Customer</th>
            <th>Service</th>
            <th>Mechanic</th>
            <th>Date</th>
            <th>Time</th>
            <th>Status</th>
            <th>Amount</th>
          </tr>
        </thead>
        <tbody>
          {ongoing.map((appt, index) => (
            <tr key={`ongoing-${index}`}>
              <td>{appt.appointment_id ?? "—"}</td>
              <td>{appt.customer_firstname ?? "Unknown"} {appt.customer_lastname ?? ""}</td>
              <td>{appt.service_name ?? "—"}</td>
              <td>{appt.mechanic_firstname ?? "—"} {appt.mechanic_lastname ?? ""}</td>
              <td>{formatDate(appt.schedule_date)}</td>
              <td>{formatTime(appt.schedule_time)}</td>
              <td>
                {statusDropdown(
                  appt,
                  ["Ongoing", "Confirmed", "Cancelled", "Completed"],
                  `ongoing-${index}`
                )}
              </td>
              <td>{appt.amount ? `₱${appt.amount}` : "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <h2> All Bookings ({appointments.length})</h2>
      <table className="booking-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Customer</th>
            <th>Service</th>
            <th>Mechanic</th>
            <th>Date</th>
            <th>Time</th>
            <th>Status</th>
            <th>Amount</th>
          </tr>
        </thead>
        <tbody>
          {appointments.map((appt, index) => (
            <tr key={`all-${index}`}>
              <td>{appt.appointment_id ?? "—"}</td>
              <td>{appt.customer_firstname ?? "Unknown"} {appt.customer_lastname ?? ""}</td>
              <td>{appt.service_name ?? "—"}</td>
              <td>{appt.mechanic_firstname ?? "—"} {appt.mechanic_lastname ?? ""}</td>
              <td>{formatDate(appt.schedule_date)}</td>
              <td>{formatTime(appt.schedule_time)}</td>
              <td>{appt.status ?? "—"}</td>
              <td>{appt.amount ? `₱${appt.amount}` : "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <style>{`
        body {
          background-color: #f9f9f9;
          margin: 0;
          font-family: 'Segoe UI', sans-serif;
        }
        .booking-container {
          padding: 2rem;
          max-width: 1000px;
          margin: auto;
        }
        h2 {
          margin-top: 2rem;
          color: #333;
        }
        .booking-table {
          width: 100%;
          border-collapse: collapse;
          margin-top: 1rem;
          background-color: #fff;
          box-shadow: 0 0 5px rgba(0,0,0,0.1);
        }
        .booking-table th,
        .booking-table td {
          border: 1px solid #ccc;
          padding: 0.75rem;
          text-align: left;
        }
        .booking-table th {
          background-color: #eee;
        }
        .status-dropdown {
          border: none;
          background-color: transparent;
          font-size: 0.9rem;
          font-family: inherit;
          color: inherit;
          cursor: pointer;
        }
        .error-message {
          color: red;
          font-weight: bold;
          padding: 1rem;
        }
        .loading-message {
          color: #666;
          padding: 1rem;
        }
      `}</style>
    </div>
  );
};

export default BookingTables;

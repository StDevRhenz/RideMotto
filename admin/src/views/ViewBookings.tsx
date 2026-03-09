import React, { useEffect, useState } from 'react';
import { getAllAppointments, updateAppointment } from '@/services/appointmentService';
import type { Appointment } from '@/types/appointment.type';

const ViewBooking: React.FC = () => {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [proofImage, setProofImage] = useState<string | null>(null);
  const [expandedRows, setExpandedRows] = useState<Set<number>>(new Set());

  const toggleRow = (id: number) => {
    setExpandedRows(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await getAllAppointments();
        console.log("Raw response:", response);
        const data = Array.isArray(response?.appointment) ? response.appointment : [];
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
      return date.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true });
    } catch {
      return timeStr;
    }
  };

  const formatAmount = (value?: number | string) => {
    if (!value) return "—";
    return `₱${Number(value).toLocaleString("en-PH", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  };

  const getImageUrl = (url?: string) => {
    if (!url) return '';
    if (url.startsWith('http://') || url.startsWith('https://')) return url;
    const uploadsUrl = import.meta.env.VITE_UPLOADS_URL || 'http://localhost:5000';
    return `${uploadsUrl}${url.startsWith('/') ? url : '/' + url}`;
  };

  const formatServices = (appt: Appointment): string => {
    if (!appt.services || appt.services.length === 0) return "—";
    return appt.services.map(s => s.service_name).join(", ");
  };

  const paymentStatusBadge = (status?: string) => {
    const color =
      status === "paid" ? "#16a34a" :
      status === "failed" ? "#dc2626" :
      "#d97706";
    return (
      <span style={{
        backgroundColor: color,
        color: "#fff",
        padding: "2px 8px",
        borderRadius: "12px",
        fontSize: "0.75rem",
        fontWeight: 600,
        textTransform: "capitalize",
      }}>
        {status ?? "unpaid"}
      </span>
    );
  };

  const statusDropdown = (appt: Appointment, options: string[], key: string) => (
    <select
      value={appt.status ?? options[0]}
      className="status-dropdown"
      key={`status-${key}`}
      onChange={async (e) => {
        const newStatus = e.target.value;
        setAppointments(prev =>
          prev.map(a => a.appointment_id === appt.appointment_id ? { ...a, status: newStatus } : a)
        );
        try {
          await updateAppointment(appt.appointment_id, newStatus);
        } catch (err) {
          console.error("Failed to update status:", err);
          alert("Error updating status");
          setAppointments(prev =>
            prev.map(a => a.appointment_id === appt.appointment_id ? { ...a, status: appt.status } : a)
          );
        }
      }}
    >
      {options.map(opt => <option key={opt} value={opt}>{opt}</option>)}
    </select>
  );

  const pending = appointments.filter(a => a.status === "Pending" || a.status === "Requesting Cancellation");
  const ongoing = appointments.filter(a => a.status === "Ongoing" || a.status === "Confirmed");

  const tableHeaders = (
    <tr>
      <th></th>
      <th>ID</th>
      <th>Customer</th>
      <th>Service(s)</th>
      <th>Mechanic</th>
      <th>Date</th>
      <th>Time</th>
      <th>Status</th>
      <th>Total</th>
      <th>Payment</th>
      <th>Method</th>
      <th>Paid At</th>
      <th>Proof</th>
    </tr>
  );

  const renderRow = (appt: Appointment, index: number, prefix: string, statusOptions?: string[]) => {
    const isExpanded = expandedRows.has(appt.appointment_id);
    const hasServices = appt.services && appt.services.length > 0;

    return (
      <React.Fragment key={`${prefix}-${index}`}>
        <tr className={isExpanded ? "row-expanded" : ""}>
          {/* Expand toggle */}
          <td style={{ textAlign: "center", width: "32px" }}>
            {hasServices && (
              <button
                className="expand-btn"
                onClick={() => toggleRow(appt.appointment_id)}
                title={isExpanded ? "Hide breakdown" : "Show pricing breakdown"}
              >
                {isExpanded ? "▲" : "▼"}
              </button>
            )}
          </td>
          <td>{appt.appointment_id ?? "—"}</td>
          <td>{appt.customer_firstname ?? "Unknown"} {appt.customer_lastname ?? ""}</td>
          <td>{formatServices(appt)}</td>
          <td>{appt.mechanic_firstname ?? "—"} {appt.mechanic_lastname ?? ""}</td>
          <td>{formatDate(appt.schedule_date)}</td>
          <td>{formatTime(appt.schedule_time)}</td>
          <td>
            {statusOptions
              ? statusDropdown(appt, statusOptions, `${prefix}-${index}`)
              : (appt.status ?? "—")}
          </td>
          <td><strong>{formatAmount(appt.total_price)}</strong></td>
          <td>{paymentStatusBadge(appt.payment_status)}</td>
          <td>{appt.payment_method ?? "—"}</td>
          <td>{appt.paid_at ? formatDate(appt.paid_at) : "—"}</td>
          <td>
            {appt.proof_image_url ? (
              <button
                className="proof-btn"
                onClick={() => setProofImage(getImageUrl(appt.proof_image_url))}
              >
                View
              </button>
            ) : "—"}
          </td>
        </tr>

        {isExpanded && hasServices && (
          <tr className="breakdown-row">
            <td colSpan={13}>
              <div className="breakdown-container">
                <p className="breakdown-title">Service Breakdown — Appointment #{appt.appointment_id}</p>
                <table className="breakdown-table">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Service Name</th>
                      <th>Description</th>
                      <th>Price</th>
                    </tr>
                  </thead>
                  <tbody>
                    {appt.services.map((svc, i) => (
                      <tr key={svc.appointment_service_id}>
                        <td>{i + 1}</td>
                        <td>{svc.service_name}</td>
                        <td className="svc-desc">{svc.service_description ?? "—"}</td>
                        <td>{formatAmount(svc.price)}</td>
                      </tr>
                    ))}
                    <tr className="breakdown-total-row">
                      <td colSpan={3} style={{ textAlign: "right", fontWeight: 700 }}>Total</td>
                      <td style={{ fontWeight: 700 }}>{formatAmount(appt.total_price)}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </td>
          </tr>
        )}
      </React.Fragment>
    );
  };

  if (error) return <p className="error-message">{error}</p>;
  if (!appointments || appointments.length === 0)
    return <p className="loading-message">Loading or no appointments found.</p>;

  return (
    <div>
      {proofImage && (
        <div className="modal-overlay" onClick={() => setProofImage(null)}>
          <div className="modal-box" onClick={e => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setProofImage(null)}>✕</button>
            <p style={{ marginBottom: "0.5rem", fontWeight: 600 }}>Payment Proof</p>
            <img src={proofImage} alt="Payment Proof" className="modal-img" />
          </div>
        </div>
      )}

      <h2>Pending Bookings</h2>
      <div className="table-wrapper">
        <table className="booking-table">
          <thead>{tableHeaders}</thead>
          <tbody>
            {pending.length === 0
              ? <tr><td colSpan={13} className="empty-row">No pending bookings.</td></tr>
              : pending.map((appt, i) =>
                  renderRow(appt, i, "pending", [
                    "Pending", "Requesting Cancellation", "Cancelled", "Confirmed", "Missed", "Ongoing",
                  ])
                )
            }
          </tbody>
        </table>
      </div>

      <h2>Ongoing Bookings</h2>
      <div className="table-wrapper">
        <table className="booking-table">
          <thead>{tableHeaders}</thead>
          <tbody>
            {ongoing.length === 0
              ? <tr><td colSpan={13} className="empty-row">No ongoing bookings.</td></tr>
              : ongoing.map((appt, i) =>
                  renderRow(appt, i, "ongoing", [
                    "Ongoing", "Confirmed", "Cancelled", "Completed",
                  ])
                )
            }
          </tbody>
        </table>
      </div>

      <h2>All Bookings ({appointments.length})</h2>
      <div className="table-wrapper">
        <table className="booking-table">
          <thead>{tableHeaders}</thead>
          <tbody>
            {appointments.map((appt, i) => renderRow(appt, i, "all"))}
          </tbody>
        </table>
      </div>

      <style>{`
        body {
          background-color: #f9f9f9;
          margin: 0;
          font-family: 'Segoe UI', sans-serif;
        }
        h2 {
          margin-top: 2rem;
          color: #333;
        }
        .table-wrapper {
          width: 100%;
          overflow-x: auto;
        }
        .booking-table {
          width: 100%;
          border-collapse: collapse;
          margin-top: 1rem;
          background-color: #fff;
          box-shadow: 0 0 5px rgba(0,0,0,0.1);
          min-width: 1100px;
        }
        .booking-table th,
        .booking-table td {
          border: 1px solid #ccc;
          padding: 0.75rem;
          text-align: left;
          vertical-align: middle;
          white-space: nowrap;
        }
        .booking-table th {
          background-color: #eee;
          font-weight: 600;
        }
        .booking-table tbody tr:hover {
          background-color: #f5f5f5;
        }
        .row-expanded {
          background-color: #eff6ff !important;
        }
        .expand-btn {
          background: none;
          border: 1px solid #ccc;
          border-radius: 4px;
          cursor: pointer;
          font-size: 0.7rem;
          padding: 2px 6px;
          color: #555;
        }
        .expand-btn:hover {
          background-color: #e5e7eb;
        }

        /* Breakdown */
        .breakdown-row td {
          background-color: #f0f7ff;
          border-top: none;
          padding: 0 1rem 1rem 2.5rem;
        }
        .breakdown-container {
          border: 1px solid #bfdbfe;
          border-radius: 8px;
          padding: 1rem;
          background: #fff;
        }
        .breakdown-title {
          font-size: 0.85rem;
          font-weight: 600;
          color: #1d4ed8;
          margin: 0 0 0.6rem 0;
        }
        .breakdown-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 0.875rem;
        }
        .breakdown-table th,
        .breakdown-table td {
          border: 1px solid #dbeafe;
          padding: 0.5rem 0.75rem;
          text-align: left;
          white-space: normal;
        }
        .breakdown-table th {
          background-color: #dbeafe;
          font-weight: 600;
          color: #1e40af;
        }
        .breakdown-table tbody tr:hover {
          background-color: #eff6ff;
        }
        .breakdown-total-row {
          background-color: #eff6ff;
        }
        .svc-desc {
          color: #6b7280;
          font-size: 0.82rem;
          white-space: normal;
          max-width: 300px;
        }

        /* Other */
        .status-dropdown {
          border: none;
          background-color: transparent;
          font-size: 0.9rem;
          font-family: inherit;
          color: inherit;
          cursor: pointer;
        }
        .proof-btn {
          background-color: #2563eb;
          color: #fff;
          border: none;
          padding: 4px 12px;
          border-radius: 6px;
          cursor: pointer;
          font-size: 0.8rem;
          font-family: inherit;
        }
        .proof-btn:hover {
          background-color: #1d4ed8;
        }
        .empty-row {
          text-align: center;
          color: #999;
          font-style: italic;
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
        .modal-overlay {
          position: fixed;
          inset: 0;
          background: rgba(0,0,0,0.6);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
        }
        .modal-box {
          background: #fff;
          border-radius: 10px;
          padding: 1.5rem;
          max-width: 500px;
          width: 90%;
          position: relative;
        }
        .modal-close {
          position: absolute;
          top: 0.75rem;
          right: 0.75rem;
          background: none;
          border: none;
          font-size: 1.1rem;
          cursor: pointer;
          color: #555;
        }
        .modal-img {
          width: 100%;
          border-radius: 8px;
          object-fit: contain;
          max-height: 400px;
        }
      `}</style>
    </div>
  );
};

export default ViewBooking;
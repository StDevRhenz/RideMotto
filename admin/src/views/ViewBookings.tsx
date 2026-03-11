import React, { useEffect, useState } from 'react';
import { getAllAppointments, updateAppointment } from '@/services/appointmentService';
import type { Appointment } from '@/types/appointment.type';

/* ─────────────────────────────────────────────
   Styles
───────────────────────────────────────────── */
const STYLES = `
  * { box-sizing: border-box; margin: 0; padding: 0; }

  .vb-wrap {
    font-family: 'Segoe UI', sans-serif;
    background: #fff;
    min-height: 100vh;
    color: #111827;
  }

  /* ── Header ── */
  .vb-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 1.25rem;
  }
  .vb-title {
    font-size: 1.75rem;
    font-weight: 700;
    color: #111827;
  }

  /* ── Toolbar ── */
  .vb-toolbar {
    display: flex;
    gap: .75rem;
    margin-bottom: 1.25rem;
    flex-wrap: wrap;
    align-items: center;
  }
  .vb-search-wrap {
    position: relative;
    flex: 1;
    min-width: 200px;
    max-width: 320px;
  }
  .vb-search-icon {
    position: absolute;
    left: .65rem;
    top: 50%;
    transform: translateY(-50%);
    color: #9ca3af;
    pointer-events: none;
    font-size: .9rem;
  }
  .vb-search {
    width: 100%;
    padding: .5rem .75rem .5rem 2rem;
    border: 1px solid #d1d5db;
    border-radius: 6px;
    font-family: 'Segoe UI', sans-serif;
    font-size: .9rem;
    outline: none;
    color: #111827;
    background: #fff;
    transition: border-color .15s;
  }
  .vb-search:focus { border-color: #3b82f6; }

  .vb-filter-select {
    padding: .5rem .75rem;
    border: 1px solid #d1d5db;
    border-radius: 6px;
    font-family: 'Segoe UI', sans-serif;
    font-size: .9rem;
    color: #111827;
    background: #fff;
    outline: none;
    cursor: pointer;
    transition: border-color .15s;
  }
  .vb-filter-select:focus { border-color: #3b82f6; }

  /* ── Tabs ── */
  .vb-tabs {
    display: flex;
    gap: 0;
    margin-bottom: 1.5rem;
    border-bottom: 2px solid #e5e7eb;
  }
  .vb-tab {
    padding: .6rem 1.25rem;
    background: none;
    border: none;
    border-bottom: 2px solid transparent;
    margin-bottom: -2px;
    font-family: 'Segoe UI', sans-serif;
    font-size: .9rem;
    font-weight: 500;
    color: #6b7280;
    cursor: pointer;
    transition: color .15s, border-color .15s;
    display: flex;
    align-items: center;
    gap: .4rem;
  }
  .vb-tab:hover { color: #111827; }
  .vb-tab.active {
    color: #2563eb;
    border-bottom-color: #2563eb;
    font-weight: 600;
  }
  .vb-tab-badge {
    background: #e5e7eb;
    color: #374151;
    font-size: .7rem;
    font-weight: 700;
    padding: 1px 6px;
    border-radius: 99px;
    min-width: 20px;
    text-align: center;
  }
  .vb-tab.active .vb-tab-badge {
    background: #dbeafe;
    color: #1d4ed8;
  }

  /* ── Section heading ── */
  .vb-section-title {
    font-size: 1rem;
    font-weight: 600;
    color: #374151;
    margin-bottom: .75rem;
    display: flex;
    align-items: center;
    gap: .5rem;
  }
  .vb-section-count {
    font-size: .75rem;
    font-weight: 600;
    background: #f3f4f6;
    color: #6b7280;
    padding: 2px 8px;
    border-radius: 99px;
  }

  /* ── Empty ── */
  .vb-empty {
    text-align: center;
    padding: 2.5rem 1rem;
    color: #9ca3af;
    font-size: .9rem;
    border: 1px dashed #e5e7eb;
    border-radius: 8px;
    margin-bottom: 1.5rem;
  }

  /* ── Card grid ── */
  .vb-cards {
    display: flex;
    flex-direction: column;
    gap: .75rem;
    margin-bottom: 2rem;
  }

  /* ── Appointment Card ── */
  .vb-card {
    border: 1px solid #e5e7eb;
    border-radius: 8px;
    background: #fff;
    overflow: hidden;
    transition: box-shadow .15s, border-color .15s;
  }
  .vb-card:hover { box-shadow: 0 2px 8px rgba(0,0,0,.08); border-color: #d1d5db; }
  .vb-card.expanded { border-color: #bfdbfe; }

  .vb-card-header {
    display: flex;
    align-items: center;
    gap: .75rem;
    padding: .85rem 1rem;
    cursor: pointer;
    user-select: none;
    flex-wrap: wrap;
  }

  .vb-card-id {
    font-size: .75rem;
    font-weight: 600;
    color: #9ca3af;
    min-width: 36px;
  }

  .vb-card-customer {
    font-weight: 600;
    font-size: .95rem;
    color: #111827;
    min-width: 130px;
    flex: 1;
  }

  .vb-card-service {
    font-size: .85rem;
    color: #4b5563;
    flex: 2;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    max-width: 260px;
  }

  .vb-card-meta {
    display: flex;
    gap: .5rem;
    align-items: center;
    flex-wrap: wrap;
    margin-left: auto;
  }

  .vb-card-date {
    font-size: .82rem;
    color: #6b7280;
    white-space: nowrap;
  }

  .vb-card-total {
    font-size: .875rem;
    font-weight: 700;
    color: #111827;
    white-space: nowrap;
  }

  .vb-expand-btn {
    background: none;
    border: 1px solid #e5e7eb;
    border-radius: 4px;
    width: 24px;
    height: 24px;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    color: #6b7280;
    font-size: .65rem;
    flex-shrink: 0;
    transition: background .1s;
  }
  .vb-expand-btn:hover { background: #f3f4f6; }

  /* ── Card body (expanded) ── */
  .vb-card-body {
    border-top: 1px solid #f3f4f6;
    padding: 1rem;
    background: #fafafa;
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
    gap: .75rem 1.25rem;
  }

  .vb-field-group {}
  .vb-field-label {
    font-size: .7rem;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: .05em;
    color: #9ca3af;
    margin-bottom: .2rem;
  }
  .vb-field-value {
    font-size: .875rem;
    color: #111827;
  }

  /* ── Status dropdown ── */
  .vb-status-select {
    border: 1px solid #d1d5db;
    border-radius: 5px;
    padding: .25rem .5rem;
    font-family: 'Segoe UI', sans-serif;
    font-size: .85rem;
    color: #111827;
    background: #fff;
    cursor: pointer;
    outline: none;
    width: 100%;
    transition: border-color .15s;
  }
  .vb-status-select:focus { border-color: #3b82f6; }

  /* ── Status badge ── */
  .vb-status-badge {
    display: inline-block;
    padding: 2px 10px;
    border-radius: 99px;
    font-size: .75rem;
    font-weight: 600;
    white-space: nowrap;
  }
  .status-pending       { background: #fef9c3; color: #854d0e; }
  .status-confirmed     { background: #dcfce7; color: #166534; }
  .status-ongoing       { background: #dbeafe; color: #1e40af; }
  .status-completed     { background: #f0fdf4; color: #15803d; border: 1px solid #bbf7d0; }
  .status-cancelled     { background: #fee2e2; color: #991b1b; }
  .status-missed        { background: #f3f4f6; color: #6b7280; }
  .status-requesting    { background: #fef3c7; color: #92400e; }
  .status-default       { background: #f3f4f6; color: #374151; }

  /* ── Payment badge ── */
  .vb-pay-badge {
    display: inline-block;
    padding: 2px 8px;
    border-radius: 99px;
    font-size: .75rem;
    font-weight: 600;
    text-transform: capitalize;
    white-space: nowrap;
  }
  .pay-paid    { background: #dcfce7; color: #166534; }
  .pay-failed  { background: #fee2e2; color: #991b1b; }
  .pay-unpaid  { background: #fef9c3; color: #854d0e; }

  /* ── Service breakdown ── */
  .vb-breakdown {
    margin-top: .75rem;
    border-top: 1px solid #e5e7eb;
    padding-top: .75rem;
    grid-column: 1 / -1;
  }
  .vb-breakdown-title {
    font-size: .78rem;
    font-weight: 600;
    color: #1d4ed8;
    margin-bottom: .5rem;
  }
  .vb-breakdown-table {
    width: 100%;
    border-collapse: collapse;
    font-size: .85rem;
  }
  .vb-breakdown-table th,
  .vb-breakdown-table td {
    border: 1px solid #dbeafe;
    padding: .4rem .6rem;
    text-align: left;
  }
  .vb-breakdown-table th {
    background: #dbeafe;
    font-weight: 600;
    color: #1e40af;
    font-size: .78rem;
  }
  .vb-breakdown-table tbody tr:hover { background: #eff6ff; }
  .vb-breakdown-total td {
    font-weight: 700;
    background: #eff6ff;
  }

  /* ── Proof button ── */
  .vb-proof-btn {
    background: #2563eb;
    color: #fff;
    border: none;
    padding: 3px 12px;
    border-radius: 5px;
    font-family: 'Segoe UI', sans-serif;
    font-size: .8rem;
    cursor: pointer;
    transition: background .15s;
  }
  .vb-proof-btn:hover { background: #1d4ed8; }

  /* ── Proof modal ── */
  .vb-modal-overlay {
    position: fixed; inset: 0;
    background: rgba(0,0,0,.55);
    display: flex; align-items: center; justify-content: center;
    z-index: 1000;
  }
  .vb-modal-box {
    background: #fff;
    border-radius: 10px;
    padding: 1.5rem;
    max-width: 500px;
    width: 90%;
    position: relative;
  }
  .vb-modal-close {
    position: absolute; top: .75rem; right: .75rem;
    background: none; border: none;
    font-size: 1.1rem; cursor: pointer; color: #6b7280;
  }
  .vb-modal-img {
    width: 100%; border-radius: 8px;
    object-fit: contain; max-height: 400px;
    margin-top: .5rem;
  }

  /* ── Error / loading ── */
  .vb-error   { color: #dc2626; font-weight: 600; padding: 1rem; }
  .vb-loading { color: #6b7280; padding: 1rem; }

  /* ── Mechanic assign ── */
  .vb-mechanic-input {
    border: 1px solid #d1d5db;
    border-radius: 5px;
    padding: .25rem .5rem;
    font-family: 'Segoe UI', sans-serif;
    font-size: .85rem;
    width: 100%;
    outline: none;
    transition: border-color .15s;
  }
  .vb-mechanic-input:focus { border-color: #3b82f6; }

  /* No results */
  .vb-no-results {
    text-align: center;
    padding: 3rem 1rem;
    color: #9ca3af;
    font-size: .95rem;
  }
`;

/* ─────────────────────────────────────────────
   Helpers
───────────────────────────────────────────── */
const formatDate = (dateStr?: string) =>
  dateStr
    ? new Date(dateStr).toLocaleDateString('en-PH', { year: 'numeric', month: 'short', day: 'numeric' })
    : '—';

const formatTime = (timeStr?: string) => {
  if (!timeStr) return '—';
  try {
    const [h, m] = timeStr.split(':');
    const d = new Date();
    d.setHours(parseInt(h, 10));
    d.setMinutes(parseInt(m, 10));
    return d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
  } catch { return timeStr; }
};

const formatAmount = (value?: number | string) => {
  if (!value && value !== 0) return '—';
  return `₱${Number(value).toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};

const getImageUrl = (url?: string) => {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  const base = import.meta.env.VITE_UPLOADS_URL || 'http://localhost:5000';
  return `${base}${url.startsWith('/') ? url : '/' + url}`;
};

const formatServices = (appt: Appointment): string => {
  if (!appt.services || appt.services.length === 0) return '—';
  return appt.services.map(s => s.service_name).join(', ');
};

const statusBadgeClass = (status?: string) => {
  const s = (status ?? '').toLowerCase();
  if (s === 'pending')   return 'status-pending';
  if (s === 'confirmed') return 'status-confirmed';
  if (s === 'ongoing')   return 'status-ongoing';
  if (s === 'completed') return 'status-completed';
  if (s === 'cancelled') return 'status-cancelled';
  if (s === 'missed')    return 'status-missed';
  if (s.includes('cancel')) return 'status-requesting';
  return 'status-default';
};

const payBadgeClass = (status?: string) => {
  if (status === 'paid')   return 'pay-paid';
  if (status === 'failed') return 'pay-failed';
  return 'pay-unpaid';
};

const ALL_STATUS_OPTIONS = ['Pending', 'Requesting Cancellation', 'Confirmed', 'Ongoing', 'Completed', 'Cancelled', 'Missed'];
const PENDING_OPTIONS    = ['Pending', 'Requesting Cancellation', 'Confirmed', 'Cancelled', 'Missed', 'Ongoing'];
const ONGOING_OPTIONS    = ['Ongoing', 'Confirmed', 'Cancelled', 'Completed'];

type TabKey = 'pending' | 'ongoing' | 'all';

/* ─────────────────────────────────────────────
   Component
───────────────────────────────────────────── */
const ViewBooking: React.FC = () => {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [error, setError]               = useState<string | null>(null);
  const [proofImage, setProofImage]     = useState<string | null>(null);
  const [expandedRows, setExpandedRows] = useState<Set<number>>(new Set());
  const [activeTab, setActiveTab]       = useState<TabKey>('pending');
  const [search, setSearch]             = useState('');
  const [payFilter, setPayFilter]       = useState('');
  const [sortOrder, setSortOrder]       = useState<'asc' | 'desc'>('asc');

  // ── Fetch ──
  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await getAllAppointments();
        console.log('Raw response:', response);
        const data = Array.isArray(response?.appointment) ? response.appointment : [];
        setAppointments(data);
      } catch (err) {
        console.error('Error fetching appointments:', err);
        setError('Failed to load appointments.');
      }
    };
    fetchData();
  }, []);

  // ── Toggle expand ──
  const toggleRow = (id: number) => {
    setExpandedRows(prev => {
      const next = new Set(prev);
      // eslint-disable-next-line @typescript-eslint/no-unused-expressions
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  // ── Status update ──
  const handleStatusChange = async (appt: Appointment, newStatus: string) => {
    setAppointments(prev =>
      prev.map(a => a.appointment_id === appt.appointment_id ? { ...a, status: newStatus } : a)
    );
    try {
      await updateAppointment(appt.appointment_id, newStatus, appt.payment_status ?? 'unpaid');
    } catch (err) {
      console.error('Failed to update status:', err);
      alert('Error updating status');
      setAppointments(prev =>
        prev.map(a => a.appointment_id === appt.appointment_id ? { ...a, status: appt.status } : a)
      );
    }
  };

  // ── Derived lists ──
  const pending = appointments.filter(a => a.status === 'Pending' || a.status === 'Requesting Cancellation');
  const ongoing = appointments.filter(a => a.status === 'Ongoing' || a.status === 'Confirmed');

  const applyFilters = (list: Appointment[]) => {
    let filtered = list;

    // Search by customer name, mechanic, or appointment ID
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      filtered = filtered.filter(a =>
        `${a.customer_firstname ?? ''} ${a.customer_lastname ?? ''}`.toLowerCase().includes(q) ||
        `${a.mechanic_firstname ?? ''} ${a.mechanic_lastname ?? ''}`.toLowerCase().includes(q) ||
        String(a.appointment_id).includes(q)
      );
    }

    // Payment filter
    if (payFilter) {
      filtered = filtered.filter(a =>
        payFilter === 'unpaid'
          ? !a.payment_status || a.payment_status === 'unpaid'
          : a.payment_status === payFilter
      );
    }

    // Sort by schedule date
    filtered = [...filtered].sort((a, b) => {
      const da = new Date(a.schedule_date ?? '').getTime() || 0;
      const db = new Date(b.schedule_date ?? '').getTime() || 0;
      return sortOrder === 'asc' ? da - db : db - da;
    });

    return filtered;
  };

  const visibleList = applyFilters(
    activeTab === 'pending' ? pending :
    activeTab === 'ongoing' ? ongoing :
    appointments
  );

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const statusOptionsFor = (_appt: Appointment): string[] => {
    if (activeTab === 'pending') return PENDING_OPTIONS;
    if (activeTab === 'ongoing') return ONGOING_OPTIONS;
    return ALL_STATUS_OPTIONS;
  };

  if (error) return <p className="vb-error">{error}</p>;

  // ── Card renderer ──
  const renderCard = (appt: Appointment) => {
    const isExpanded = expandedRows.has(appt.appointment_id);
    const hasServices = appt.services && appt.services.length > 0;
    const editable = activeTab !== 'all';

    return (
      <div key={appt.appointment_id} className={`vb-card${isExpanded ? ' expanded' : ''}`}>
        {/* Card Header — always visible, click to expand */}
        <div className="vb-card-header" onClick={() => toggleRow(appt.appointment_id)}>
          <span className="vb-card-id">#{appt.appointment_id}</span>
          <span className="vb-card-customer">
            {appt.customer_firstname ?? 'Unknown'} {appt.customer_lastname ?? ''}
          </span>
          <span className="vb-card-service" title={formatServices(appt)}>
            {formatServices(appt)}
          </span>
          <div className="vb-card-meta">
            <span className="vb-card-date">
              {formatDate(appt.schedule_date)} · {formatTime(appt.schedule_time)}
            </span>
            <span className={`vb-status-badge ${statusBadgeClass(appt.status)}`}>
              {appt.status ?? 'Pending'}
            </span>
            <span className={`vb-pay-badge ${payBadgeClass(appt.payment_status)}`}>
              {appt.payment_status ?? 'unpaid'}
            </span>
            <span className="vb-card-total">{formatAmount(appt.total_price)}</span>
            <button
              type="button"
              className="vb-expand-btn"
              onClick={e => { e.stopPropagation(); toggleRow(appt.appointment_id); }}
              title={isExpanded ? 'Collapse' : 'Expand'}
            >
              {isExpanded ? '▲' : '▼'}
            </button>
          </div>
        </div>

        {/* Card Body — expanded details */}
        {isExpanded && (
          <div className="vb-card-body">
            {/* Mechanic */}
            <div className="vb-field-group">
              <div className="vb-field-label">Mechanic</div>
              <div className="vb-field-value">
                {appt.mechanic_firstname
                  ? `${appt.mechanic_firstname} ${appt.mechanic_lastname ?? ''}`
                  : '—'}
              </div>
            </div>

            {/* Schedule */}
            <div className="vb-field-group">
              <div className="vb-field-label">Schedule</div>
              <div className="vb-field-value">
                {formatDate(appt.schedule_date)}, {formatTime(appt.schedule_time)}
              </div>
            </div>

            {/* Status (editable on pending/ongoing tabs) */}
            <div className="vb-field-group">
              <div className="vb-field-label">Status</div>
              {editable ? (
                <select
                  aria-label="Appointment status"
                  className="vb-status-select"
                  value={appt.status ?? 'Pending'}
                  onClick={e => e.stopPropagation()}
                  onChange={e => handleStatusChange(appt, e.target.value)}
                >
                  {statusOptionsFor(appt).map(opt => (
                    <option key={opt} value={opt}>{opt}</option>
                  ))}
                </select>
              ) : (
                <span className={`vb-status-badge ${statusBadgeClass(appt.status)}`}>
                  {appt.status ?? '—'}
                </span>
              )}
            </div>

            {/* Payment status — editable */}
            <div className="vb-field-group">
              <div className="vb-field-label">Payment Status</div>
              <select
                aria-label="Payment status"
                className="vb-status-select"
                value={appt.payment_status ?? 'unpaid'}
                onClick={e => e.stopPropagation()}
                onChange={e => {
                  const newVal = e.target.value;
                  setAppointments(prev =>
                    prev.map(a => a.appointment_id === appt.appointment_id
                      ? { ...a, payment_status: newVal }
                      : a
                    )
                  );
                  updateAppointment(appt.appointment_id, appt.status ?? '', newVal).catch(err => {
                    console.error('Failed to update payment status:', err);
                    alert('Error updating payment status');
                    setAppointments(prev =>
                      prev.map(a => a.appointment_id === appt.appointment_id
                        ? { ...a, payment_status: appt.payment_status }
                        : a
                      )
                    );
                  });
                }}
              >
                <option value="unpaid">Unpaid</option>
                <option value="paid">Paid</option>
                <option value="failed">Failed</option>
              </select>
            </div>

            {/* Payment method */}
            <div className="vb-field-group">
              <div className="vb-field-label">Payment Method</div>
              <div className="vb-field-value">{appt.payment_method ?? '—'}</div>
            </div>

            {/* Paid at */}
            <div className="vb-field-group">
              <div className="vb-field-label">Paid At</div>
              <div className="vb-field-value">{appt.paid_at ? formatDate(appt.paid_at) : '—'}</div>
            </div>

            {/* Total */}
            <div className="vb-field-group">
              <div className="vb-field-label">Total</div>
              <div className="vb-field-value" style={{ fontWeight: 700 }}>
                {formatAmount(appt.total_price)}
              </div>
            </div>

            {/* Proof */}
            <div className="vb-field-group">
              <div className="vb-field-label">Proof of Payment</div>
              <div className="vb-field-value">
                {appt.proof_image_url ? (
                  <button
                    type="button"
                    className="vb-proof-btn"
                    onClick={e => { e.stopPropagation(); setProofImage(getImageUrl(appt.proof_image_url)); }}
                  >
                    View
                  </button>
                ) : '—'}
              </div>
            </div>

            {/* Service breakdown */}
            {hasServices && (
              <div className="vb-breakdown">
                <div className="vb-breakdown-title">
                  Service Breakdown — Appointment #{appt.appointment_id}
                </div>
                <table className="vb-breakdown-table">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Service</th>
                      <th>Description</th>
                      <th>Price</th>
                    </tr>
                  </thead>
                  <tbody>
                    {appt.services.map((svc, i) => (
                      <tr key={svc.appointment_service_id}>
                        <td>{i + 1}</td>
                        <td>{svc.service_name}</td>
                        <td style={{ color: '#6b7280', fontSize: '.82rem' }}>
                          {svc.service_description ?? '—'}
                        </td>
                        <td>{formatAmount(svc.price)}</td>
                      </tr>
                    ))}
                    <tr className="vb-breakdown-total">
                      <td colSpan={3} style={{ textAlign: 'right' }}>Total</td>
                      <td>{formatAmount(appt.total_price)}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <>
      <style>{STYLES}</style>
      <div className="vb-wrap">

        {/* Proof image modal */}
        {proofImage && (
          <div className="vb-modal-overlay" onClick={() => setProofImage(null)}>
            <div className="vb-modal-box" onClick={e => e.stopPropagation()}>
              <button type="button" className="vb-modal-close" onClick={() => setProofImage(null)}>✕</button>
              <p style={{ fontWeight: 600, marginBottom: '.25rem' }}>Payment Proof</p>
              <img src={proofImage} alt="Payment Proof" className="vb-modal-img" />
            </div>
          </div>
        )}

        {/* Header */}
        <div className="vb-header">
          <h1 className="vb-title">Appointments</h1>
        </div>

        {/* Toolbar — search + filters */}
        <div className="vb-toolbar">
          <div className="vb-search-wrap">
            <span className="vb-search-icon">🔍</span>
            <input
              className="vb-search"
              type="text"
              placeholder="Search customer, mechanic, ID…"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>

          <select
            aria-label="Filter by payment status"
            className="vb-filter-select"
            value={payFilter}
            onChange={e => setPayFilter(e.target.value)}
          >
            <option value="">All Payments</option>
            <option value="paid">Paid</option>
            <option value="unpaid">Unpaid</option>
            <option value="failed">Failed</option>
          </select>

          <select
            aria-label="Sort by date"
            className="vb-filter-select"
            value={sortOrder}
            onChange={e => setSortOrder(e.target.value as 'asc' | 'desc')}
          >
            <option value="asc">Date ↑ Oldest first</option>
            <option value="desc">Date ↓ Newest first</option>
          </select>
        </div>

        {/* Tabs */}
        <div className="vb-tabs">
          {([
            { key: 'pending', label: 'Pending', count: pending.length },
            { key: 'ongoing', label: 'Ongoing', count: ongoing.length },
            { key: 'all',     label: 'All',     count: appointments.length },
          ] as { key: TabKey; label: string; count: number }[]).map(tab => (
            <button
              type="button"
              key={tab.key}
              className={`vb-tab${activeTab === tab.key ? ' active' : ''}`}
              onClick={() => setActiveTab(tab.key)}
            >
              {tab.label}
              <span className="vb-tab-badge">{tab.count}</span>
            </button>
          ))}
        </div>

        {/* Cards */}
        {appointments.length === 0 ? (
          <p className="vb-loading">No appointments found.</p>
        ) : visibleList.length === 0 ? (
          <div className="vb-no-results">No results match your filters.</div>
        ) : (
          <div className="vb-cards">
            {visibleList.map(appt => renderCard(appt))}
          </div>
        )}

      </div>
    </>
  );
};

export default ViewBooking;
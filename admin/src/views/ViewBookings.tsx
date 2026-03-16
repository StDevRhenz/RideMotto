/* eslint-disable @typescript-eslint/no-unused-vars */
import React, { useEffect, useState } from 'react';
import { getAllAppointments, updateAppointment } from '@/services/appointmentService';
import type { Appointment } from '@/types/appointment.type';

/* ─────────────────────────────────────────────
   Helpers
───────────────────────────────────────────── */
const formatDate = (dateStr?: string) =>
  dateStr
    ? new Date(dateStr).toLocaleDateString('en-PH', { year: 'numeric', month: 'short', day: 'numeric' })
    : '—';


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

const STATUS_COLORS: Record<string, { bg: string; color: string; dot: string }> = {
  pending:                   { bg: '#fef9c3', color: '#854d0e',  dot: '#f59e0b' },
  confirmed:                 { bg: '#e0e7ff', color: '#3730a3',  dot: '#6366f1' },
  ongoing:                   { bg: '#dbeafe', color: '#1e40af',  dot: '#3b82f6' },
  completed:                 { bg: '#dcfce7', color: '#166534',  dot: '#22c55e' },
  cancelled:                 { bg: '#fee2e2', color: '#991b1b',  dot: '#ef4444' },
  missed:                    { bg: '#f3f4f6', color: '#6b7280',  dot: '#9ca3af' },
  'requesting cancellation': { bg: '#fef3c7', color: '#92400e', dot: '#f97316' },
};
const getStatusStyle = (s?: string) =>
  STATUS_COLORS[(s ?? '').toLowerCase()] ?? { bg: '#f3f4f6', color: '#374151', dot: '#9ca3af' };


const ALL_STATUS_OPTIONS = ['Pending', 'Requesting Cancellation', 'Confirmed', 'Ongoing', 'Completed', 'Cancelled', 'Missed'];

/* ── Overlap detection ── */
const BUFFER_MINUTES   = 60;
const IGNORED_STATUSES = ['Cancelled', 'Missed'];
const toMinutes = (t: string) => { const [h, m] = t.split(':').map(Number); return isNaN(h) || isNaN(m) ? -1 : h * 60 + m; };
const hasTimeOverlap = (a: string, b: string) => { const x = toMinutes(a), y = toMinutes(b); return x !== -1 && y !== -1 && Math.abs(x - y) < BUFFER_MINUTES; };

/* ── Customer Avatar ── */
const CustomerAvatar: React.FC<{ name: string; imgUrl?: string; size?: number }> = ({ name, imgUrl, size = 30 }) => {
  const src      = getImageUrl(imgUrl);
  const initials = name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
  const palette  = ['#6366f1','#8b5cf6','#ec4899','#14b8a6','#f59e0b','#3b82f6','#10b981'];
  const bg       = palette[name.charCodeAt(0) % palette.length];
  return src ? (
    <img src={src} alt={name} style={{ width: size, height: size, borderRadius: '50%', objectFit: 'cover', flexShrink: 0 }} />
  ) : (
    <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: size, height: size, borderRadius: '50%', background: bg, color: '#fff', fontSize: size * 0.33, fontWeight: 700, flexShrink: 0 }}>
      {initials || '?'}
    </span>
  );
};

/* ─────────────────────────────────────────────
   Main Component
───────────────────────────────────────────── */
const ViewBooking: React.FC = () => {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [error, setError]               = useState<string | null>(null);
  const [proofImage, setProofImage]     = useState<string | null>(null);
  const [expandedRow, setExpandedRow]   = useState<number | null>(null);
  const [search, setSearch]             = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [dateFilter, setDateFilter]     = useState('');
  const [drafts, setDrafts]             = useState<Record<number, { mechanic: string; price: string; services: string }>>({});

  /* ── New Appointment state ── */
  const [showNewModal, setShowNewModal]   = useState(false);
  const [submitting, setSubmitting]       = useState(false);
  const [newForm, setNewForm]             = useState({ customer_firstname: '', customer_lastname: '', mechanic_id: '', schedule_date: '', schedule_time: '', service_names: '', payment_method: 'cash' });
  const [availStatus, setAvailStatus]     = useState<null | { ok: true; message: string } | { ok: false; message: string; conflict_time: string; conflict_customer: string }>(null);
  const [checkingAvail, setCheckingAvail] = useState(false);

  const resetNewForm = () => { setNewForm({ customer_firstname: '', customer_lastname: '', mechanic_id: '', schedule_date: '', schedule_time: '', service_names: '', payment_method: 'cash' }); setAvailStatus(null); };

  /* ── Fetch ── */
  const fetchAppts = async () => {
    try {
      const r = await getAllAppointments();
      setAppointments(Array.isArray(r?.appointment) ? r.appointment : []);
    } catch { setError('Failed to load appointments.'); }
  };
  useEffect(() => { fetchAppts(); }, []);

  /* ── Status / Payment update ── */
  const handleStatusChange = async (appt: Appointment, newStatus: string) => {
    setAppointments(p => p.map(a => a.appointment_id === appt.appointment_id ? { ...a, status: newStatus } : a));
    try { await updateAppointment(appt.appointment_id, newStatus); }
    catch { alert('Error updating status'); setAppointments(p => p.map(a => a.appointment_id === appt.appointment_id ? { ...a, status: appt.status } : a)); }
  };
  const handlePaymentChange = async (appt: Appointment, newVal: string) => {
    setAppointments(p => p.map(a => a.appointment_id === appt.appointment_id ? { ...a, payment_status: newVal } : a));
    try { await updateAppointment(appt.appointment_id, appt.status ?? 'Pending'); }
    catch { alert('Error updating payment'); setAppointments(p => p.map(a => a.appointment_id === appt.appointment_id ? { ...a, payment_status: appt.payment_status } : a)); }
  };

  /* ── Overlap check ── */
  const checkOverlap = async (mechanicId: string, date: string, time: string) => {
    if (!mechanicId || !date || !time) { setAvailStatus(null); return; }
    setCheckingAvail(true); setAvailStatus(null);
    try {
      const r = await getAllAppointments();
      const all: Appointment[] = Array.isArray(r?.appointment) ? r.appointment : [];
      const conflict = all.find(a =>
        String(a.mechanic_id) === mechanicId &&
        a.schedule_date?.slice(0, 10) === date &&
        a.schedule_time &&
        !IGNORED_STATUSES.includes(a.status ?? '') &&
        hasTimeOverlap(a.schedule_time, time)
      );
      if (conflict) {
        const cname = [conflict.customer_firstname, conflict.customer_lastname].filter(Boolean).join(' ') || 'another customer';
        setAvailStatus({ ok: false, message: 'Mechanic already has a booking within 1 hour of this time.', conflict_time: conflict.schedule_time ?? '', conflict_customer: cname });
      } else {
        setAvailStatus({ ok: true, message: 'Mechanic is available at this time.' });
      }
    } catch { setAvailStatus(null); }
    finally { setCheckingAvail(false); }
  };

  const handleNewFormChange = (field: string, value: string) => {
    const updated = { ...newForm, [field]: value };
    setNewForm(updated);
    if (['mechanic_id','schedule_date','schedule_time'].includes(field)) {
      checkOverlap(
        field === 'mechanic_id'   ? value : updated.mechanic_id,
        field === 'schedule_date' ? value : updated.schedule_date,
        field === 'schedule_time' ? value : updated.schedule_time,
      );
    }
  };

  const handleCreateAppointment = async () => {
    const { customer_firstname, customer_lastname, mechanic_id, schedule_date, schedule_time } = newForm;
    if (!customer_firstname || !customer_lastname || !schedule_date || !schedule_time) { alert('Please fill in all required fields.'); return; }
    if (availStatus && !availStatus.ok) { alert('Please resolve the scheduling conflict before booking.'); return; }
    setSubmitting(true);
    try {
      const r = await getAllAppointments();
      const all: Appointment[] = Array.isArray(r?.appointment) ? r.appointment : [];
      const conflict = all.find(a => String(a.mechanic_id) === mechanic_id && a.schedule_date?.slice(0, 10) === schedule_date && a.schedule_time && !IGNORED_STATUSES.includes(a.status ?? '') && hasTimeOverlap(a.schedule_time, schedule_time));
      if (conflict) {
        const cname = [conflict.customer_firstname, conflict.customer_lastname].filter(Boolean).join(' ') || 'another customer';
        setAvailStatus({ ok: false, message: 'Conflict detected on submit. Choose another time.', conflict_time: conflict.schedule_time ?? '', conflict_customer: cname });
        setSubmitting(false); return;
      }
      // TODO: Call API to create appointment here, then refresh list
      setShowNewModal(false); resetNewForm(); await fetchAppts();
    } catch (err) { console.error(err); alert('Failed to create appointment. Please try again.'); }
    finally { setSubmitting(false); }
  };

  /* ── Filtering ── */
  const visible = appointments.filter(a => {
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      if (!`${a.customer_firstname ?? ''} ${a.customer_lastname ?? ''}`.toLowerCase().includes(q) &&
          !`${a.mechanic_firstname ?? ''} ${a.mechanic_lastname ?? ''}`.toLowerCase().includes(q) &&
          !String(a.appointment_id).includes(q)) return false;
    }
    if (statusFilter && (a.status ?? '').toLowerCase() !== statusFilter.toLowerCase()) return false;
    if (dateFilter && a.schedule_date?.slice(0, 10) !== dateFilter) return false;
    return true;
  });

  const statusOptionsFor = (_appt: Appointment) => ALL_STATUS_OPTIONS;

  if (error) return <p style={{ color: '#dc2626', padding: '1rem', fontFamily: "'Segoe UI', sans-serif" }}>{error}</p>;

  /* ─── Shared micro-styles ─── */
  const labelSt: React.CSSProperties  = { fontSize: '.68rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.06em', color: '#94a3b8', marginBottom: '.3rem' };
  const inputSt: React.CSSProperties  = { width: '100%', border: '1.5px solid #e8edf2', borderRadius: '8px', padding: '.45rem .7rem', fontFamily: "'Segoe UI', sans-serif", fontSize: '.875rem', color: '#1e293b', background: '#fff', outline: 'none', boxSizing: 'border-box' as const };
  const selectSt: React.CSSProperties = { ...inputSt, cursor: 'pointer' };

  /* Table styles */
  const thSt: React.CSSProperties = { padding: '.65rem 1rem', fontWeight: 600, fontSize: '.78rem', color: '#94a3b8', textAlign: 'left', whiteSpace: 'nowrap', borderBottom: '1px solid #f1f5f9', background: 'transparent' };
  const tdSt: React.CSSProperties = { padding: '.75rem 1rem', fontSize: '.875rem', verticalAlign: 'middle', borderBottom: '1px solid #f8fafc' };

  /* ─────────────────────────────────────────────
     EXPANDED DETAIL PANEL
  ───────────────────────────────────────────── */
  const renderDetailPanel = (appt: Appointment) => {
    const draft = drafts[appt.appointment_id] ?? { mechanic: '', price: '', services: '' };
    return (
      <tr key={`detail-${appt.appointment_id}`}>
        <td colSpan={7} style={{ padding: 0, borderBottom: '1px solid #f1f5f9' }}>
          <div style={{ background: '#f8fafc', padding: '1.25rem 1.5rem', display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(185px,1fr))', gap: '1rem 1.5rem', borderTop: '1px dashed #e2e8f0' }}>

            {[
              { label: 'Mechanic',        key: 'mechanic',  ph: 'e.g. Juan dela Cruz',  type: 'text'   },
              { label: 'Services',        key: 'services',  ph: 'e.g. Oil change',       type: 'text'   },
              { label: 'Total Price (₱)', key: 'price',     ph: '0.00',                  type: 'number' },
            ].map(f => (
              <div key={f.key}>
                <div style={labelSt}>{f.label}</div>
                <input style={inputSt} type={f.type} value={[f.key]} placeholder={f.ph}
                  onChange={e => setDrafts(p => ({ ...p, [appt.appointment_id]: { ...p[appt.appointment_id], [f.key]: e.target.value } }))} />
              </div>
            ))}

            <div>
              <div style={labelSt}>Appointment Status</div>
              <select style={selectSt} value={appt.status ?? 'Pending'} onChange={e => handleStatusChange(appt, e.target.value)}>
                {statusOptionsFor(appt).map(opt => <option key={opt} value={opt}>{opt}</option>)}
              </select>
            </div>

            <div>
              <div style={labelSt}>Payment Status</div>
              <select style={selectSt} value={appt.payment_status ?? 'unpaid'} onChange={e => handlePaymentChange(appt, e.target.value)}>
                <option value="unpaid">Unpaid</option>
                <option value="paid">Paid</option>
                <option value="failed">Failed</option>
              </select>
            </div>

            <div>
              <div style={labelSt}>Payment Method</div>
              <div style={{ fontSize: '.875rem', color: '#1e293b' }}>{appt.payment_method ?? '—'}</div>
            </div>

            <div>
              <div style={labelSt}>Paid At</div>
              <div style={{ fontSize: '.875rem', color: '#1e293b' }}>{appt.paid_at ? formatDate(appt.paid_at) : '—'}</div>
            </div>

            <div>
              <div style={labelSt}>Proof of Payment</div>
              {appt.proof_image_url
                ? <button type="button" style={{ background: '#0d9488', color: '#fff', border: 'none', padding: '4px 14px', borderRadius: 6, fontSize: '.82rem', cursor: 'pointer', fontFamily: "'Segoe UI', sans-serif" }} onClick={() => setProofImage(getImageUrl(appt.proof_image_url))}>View</button>
                : <div style={{ fontSize: '.875rem', color: '#94a3b8' }}>—</div>}
            </div>
          </div>

          {/* Service breakdown */}
          {appt.services && appt.services.length > 0 && (
            <div style={{ padding: '0 1.5rem 1rem', background: '#f8fafc' }}>
              <div style={{ fontSize: '.72rem', fontWeight: 700, color: '#0d9488', marginBottom: '.5rem', textTransform: 'uppercase', letterSpacing: '.05em' }}>Service Breakdown</div>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '.85rem' }}>
                <thead>
                  <tr style={{ background: '#f0fdf9' }}>
                    {['#','Service','Description','Price'].map((h, i) => (
                      <th key={h} style={{ padding: '.4rem .6rem', fontWeight: 700, fontSize: '.72rem', color: '#0d9488', textAlign: i === 3 ? 'right' : 'left', borderBottom: '1px solid #ccfbf1' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {appt.services.map((svc, i) => (
                    <tr key={svc.appointment_service_id} style={{ borderBottom: '1px solid #f0fdf9' }}>
                      <td style={{ padding: '.4rem .6rem' }}>{i + 1}</td>
                      <td style={{ padding: '.4rem .6rem' }}>{svc.service_name}</td>
                      <td style={{ padding: '.4rem .6rem', color: '#6b7280', fontSize: '.8rem' }}>{svc.service_description ?? '—'}</td>
                      <td style={{ padding: '.4rem .6rem', textAlign: 'right' }}>{formatAmount(svc.price)}</td>
                    </tr>
                  ))}
                  <tr style={{ background: '#f0fdf9', fontWeight: 700 }}>
                    <td colSpan={3} style={{ padding: '.4rem .6rem', textAlign: 'right' }}>Total</td>
                    <td style={{ padding: '.4rem .6rem', textAlign: 'right' }}>{formatAmount(appt.total_price)}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          )}

          <div style={{ padding: '0 1.5rem 1.25rem', display: 'flex', gap: '.5rem', background: '#f8fafc' }}>
            <button type="button" style={{ background: '#0d9488', color: '#fff', border: 'none', padding: '6px 20px', borderRadius: 7, fontSize: '.85rem', fontWeight: 700, cursor: 'pointer', fontFamily: "'Segoe UI', sans-serif" }}
              onClick={() => { console.log('Save', appt.appointment_id, draft); setExpandedRow(null); }}>
              Save Changes
            </button>
            <button type="button" style={{ background: '#fff', color: '#374151', border: '1.5px solid #e2e8f0', padding: '6px 16px', borderRadius: 7, fontSize: '.85rem', cursor: 'pointer', fontFamily: "'Segoe UI', sans-serif" }}
              onClick={() => setExpandedRow(null)}>
              Cancel
            </button>
          </div>
        </td>
      </tr>
    );
  };

  /* ── Table row ── */
  const renderRow = (appt: Appointment, rowNum: number) => {
    const isExpanded = expandedRow === appt.appointment_id;
    const ss   = getStatusStyle(appt.status);
    const name = `${appt.customer_firstname ?? 'Unknown'} ${appt.customer_lastname ?? ''}`.trim();
    const mechName = appt.mechanic_firstname ? `${appt.mechanic_firstname} ${appt.mechanic_lastname ?? ''}`.trim() : '—';

    return (
      <React.Fragment key={appt.appointment_id}>
        <tr
          style={{ background: isExpanded ? '#f0fdfa' : '#fff', cursor: 'pointer', transition: 'background .1s' }}
          onClick={() => {
            if (expandedRow !== appt.appointment_id) {
              setDrafts(p => ({ ...p, [appt.appointment_id]: { mechanic: mechName === '—' ? '' : mechName, price: appt.total_price != null ? String(appt.total_price) : '', services: formatServices(appt) === '—' ? '' : formatServices(appt) } }));
            }
            setExpandedRow(prev => prev === appt.appointment_id ? null : appt.appointment_id);
          }}
          onMouseEnter={e => { if (!isExpanded) (e.currentTarget as HTMLElement).style.background = '#f8fafc'; }}
          onMouseLeave={e => { if (!isExpanded) (e.currentTarget as HTMLElement).style.background = '#fff'; }}
        >
          {/* Row # */}
          <td style={{ ...tdSt, color: '#94a3b8', fontSize: '.75rem', fontWeight: 700, width: 48 }}>
            FR{String(rowNum).padStart(3,'0')}
          </td>

          {/* Customer */}
          <td style={tdSt}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '.5rem' }}>
              <CustomerAvatar name={name} />
              <span style={{ fontWeight: 500, color: '#374151', fontSize: '.875rem' }}>{name}</span>
            </div>
          </td>

          {/* Service */}
          <td style={{ ...tdSt, color: '#6b7280', maxWidth: 160, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontSize: '.85rem' }}>
            {formatServices(appt)}
          </td>

          {/* Mechanic */}
          <td style={{ ...tdSt, color: '#6b7280', fontSize: '.85rem' }}>{mechName}</td>

          {/* Date */}
          <td style={{ ...tdSt, color: '#6b7280', fontSize: '.85rem', whiteSpace: 'nowrap' }}>
            {formatDate(appt.schedule_date)}
          </td>

          {/* Amount */}
          <td style={{ ...tdSt, fontWeight: 700, color: '#111827', whiteSpace: 'nowrap' }}>
            {formatAmount(appt.total_price)}
          </td>

          {/* Status */}
          <td style={tdSt}>
            <span style={{ display: 'inline-block', padding: '4px 14px', borderRadius: '99px', fontSize: '.75rem', fontWeight: 600, background: ss.bg, color: ss.color, whiteSpace: 'nowrap' }}>
              {appt.status ?? 'Pending'}
            </span>
          </td>
        </tr>
        {isExpanded && renderDetailPanel(appt)}
      </React.Fragment>
    );
  };

  /* ─────────────────────────────────────────────
     RENDER
  ───────────────────────────────────────────── */
  return (
    <div style={{ fontFamily: "'Segoe UI', sans-serif", background: '#f5f7fa', minHeight: '100vh', color: '#0f172a', padding: '1.5rem' }}>

      {/* ── New Appointment Modal ── */}
      {showNewModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(15,23,42,.45)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1100 }}
          onClick={() => { setShowNewModal(false); resetNewForm(); }}>
          <div style={{ background: '#fff', borderRadius: 16, padding: '2rem', width: 520, maxHeight: '90vh', overflowY: 'auto', boxShadow: '0 24px 64px rgba(0,0,0,.15)' }}
            onClick={e => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
              <div>
                <div style={{ fontWeight: 700, fontSize: '1.05rem', color: '#0f172a' }}>New Appointment</div>
                <div style={{ fontSize: '.78rem', color: '#94a3b8', marginTop: 3 }}>Fill in the details to book a slot.</div>
              </div>
              <button type="button" style={{ background: 'none', border: 'none', fontSize: '1.1rem', cursor: 'pointer', color: '#94a3b8' }} onClick={() => { setShowNewModal(false); resetNewForm(); }}>✕</button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div><div style={labelSt}>First Name *</div><input style={inputSt} value={newForm.customer_firstname} placeholder="e.g. Juan" onChange={e => handleNewFormChange('customer_firstname', e.target.value)} /></div>
              <div><div style={labelSt}>Last Name *</div><input style={inputSt} value={newForm.customer_lastname} placeholder="e.g. dela Cruz" onChange={e => handleNewFormChange('customer_lastname', e.target.value)} /></div>
              <div>
                <div style={labelSt}>Mechanic ID</div>
                <input style={inputSt} type="number" value={newForm.mechanic_id} placeholder="e.g. 3" onChange={e => handleNewFormChange('mechanic_id', e.target.value)} />
                <div style={{ fontSize: '.68rem', color: '#94a3b8', marginTop: 3 }}>Leave blank to assign later</div>
              </div>
              <div><div style={labelSt}>Payment Method</div>
                <select style={selectSt} value={newForm.payment_method} onChange={e => handleNewFormChange('payment_method', e.target.value)}>
                  <option value="cash">Cash</option>
                  <option value="gcash">GCash</option>
                  <option value="card">Card</option>
                  <option value="bank_transfer">Bank Transfer</option>
                </select>
              </div>
              <div><div style={labelSt}>Schedule Date *</div><input style={inputSt} type="date" value={newForm.schedule_date} onChange={e => handleNewFormChange('schedule_date', e.target.value)} /></div>
              <div><div style={labelSt}>Schedule Time *</div><input style={inputSt} type="time" value={newForm.schedule_time} onChange={e => handleNewFormChange('schedule_time', e.target.value)} /></div>
              <div style={{ gridColumn: '1 / -1' }}>
                <div style={labelSt}>Services (comma-separated)</div>
                <input style={inputSt} value={newForm.service_names} placeholder="e.g. Oil change, Brake check" onChange={e => handleNewFormChange('service_names', e.target.value)} />
              </div>
            </div>

            {/* Availability feedback */}
            {newForm.mechanic_id && newForm.schedule_date && newForm.schedule_time && (
              <div style={{ marginTop: '1rem' }}>
                {checkingAvail && <div style={{ padding: '10px 14px', borderRadius: 8, background: '#f8fafc', border: '1.5px solid #e2e8f0', fontSize: '.82rem', color: '#64748b' }}>⏳ Checking availability…</div>}
                {!checkingAvail && availStatus?.ok === true && (
                  <div style={{ padding: '10px 14px', borderRadius: 8, background: '#f0fdf9', border: '1.5px solid #6ee7b7', display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span>✅</span><span style={{ fontSize: '.85rem', fontWeight: 600, color: '#065f46' }}>{availStatus.message}</span>
                  </div>
                )}
                {!checkingAvail && availStatus?.ok === false && (
                  <div style={{ padding: '10px 14px', borderRadius: 8, background: '#fef2f2', border: '1.5px solid #fca5a5' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}><span>⚠️</span><span style={{ fontSize: '.85rem', fontWeight: 700, color: '#991b1b' }}>{availStatus.message}</span></div>
                    <div style={{ fontSize: '.78rem', color: '#b91c1c', paddingLeft: 26 }}>Existing booking at <strong>{availStatus.conflict_time}</strong> for <strong>{availStatus.conflict_customer}</strong>.</div>
                  </div>
                )}
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '.5rem', marginTop: '1.5rem' }}>
              <button type="button" disabled={submitting} onClick={() => { setShowNewModal(false); resetNewForm(); }}
                style={{ background: '#fff', color: '#374151', border: '1.5px solid #e2e8f0', padding: '8px 20px', borderRadius: 8, fontSize: '.875rem', cursor: 'pointer', fontFamily: "'Segoe UI', sans-serif" }}>
                Cancel
              </button>
              <button type="button" disabled={submitting || checkingAvail || availStatus?.ok === false} onClick={handleCreateAppointment}
                style={{ background: submitting || checkingAvail || availStatus?.ok === false ? '#94a3b8' : '#2563eb', color: '#fff', border: 'none', padding: '8px 24px', borderRadius: 8, fontSize: '.875rem', fontWeight: 700, cursor: submitting || checkingAvail || availStatus?.ok === false ? 'not-allowed' : 'pointer', fontFamily: "'Segoe UI', sans-serif" }}>
                {submitting ? 'Booking…' : 'Book Appointment'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Proof Modal ── */}
      {proofImage && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,.55)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}
          onClick={() => setProofImage(null)}>
          <div style={{ background: '#fff', borderRadius: 12, padding: '1.5rem', maxWidth: 500, width: '90%', position: 'relative' }} onClick={e => e.stopPropagation()}>
            <button type="button" style={{ position: 'absolute', top: '.75rem', right: '.75rem', background: 'none', border: 'none', fontSize: '1.1rem', cursor: 'pointer', color: '#6b7280' }} onClick={() => setProofImage(null)}>✕</button>
            <p style={{ fontWeight: 600, marginBottom: '.25rem' }}>Payment Proof</p>
            <img src={proofImage} alt="Payment Proof" style={{ width: '100%', borderRadius: 8, objectFit: 'contain', maxHeight: 400, marginTop: '.5rem' }} />
          </div>
        </div>
      )}

      {/* ── Filter Card (reference top section) ── */}
      <div style={{ background: '#fff', borderRadius: 16, padding: '1.25rem 1.5rem', marginBottom: '1.25rem', boxShadow: '0 1px 4px rgba(0,0,0,.05)', border: '1px solid #f0f4f8' }}>
        <div style={{ display: 'flex', gap: '1.25rem', flexWrap: 'wrap', alignItems: 'flex-end' }}>

          {/* Search */}
          <div style={{ flex: 2, minWidth: 180 }}>
            <div style={{ fontSize: '.78rem', fontWeight: 600, color: '#374151', marginBottom: '.4rem' }}>Search</div>
            <input type="text" placeholder="Search bookings…" value={search} onChange={e => setSearch(e.target.value)}
              style={{ ...inputSt, background: '#f8fafc' }} />
          </div>

          {/* Status filter */}
          <div style={{ flex: 1, minWidth: 140 }}>
            <div style={{ fontSize: '.78rem', fontWeight: 600, color: '#374151', marginBottom: '.4rem' }}>Status</div>
            <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} style={{ ...selectSt, background: '#f8fafc' }}>
              <option value="">All Status</option>
              {ALL_STATUS_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>

          {/* Date filter */}
          <div style={{ flex: 1, minWidth: 150 }}>
            <div style={{ fontSize: '.78rem', fontWeight: 600, color: '#374151', marginBottom: '.4rem' }}>Date</div>
            <input type="date" value={dateFilter} onChange={e => setDateFilter(e.target.value)}
              style={{ ...inputSt, background: '#f8fafc', color: dateFilter ? '#1e293b' : '#94a3b8' }} />
          </div>

          {/* Filter button */}
          <button type="button"
            onClick={() => { /* filters are reactive, this is just UX confirmation */ }}
            style={{ background: '#2563eb', color: '#fff', border: 'none', padding: '.55rem 1.75rem', borderRadius: 8, fontSize: '.9rem', fontWeight: 700, cursor: 'pointer', fontFamily: "'Segoe UI', sans-serif", whiteSpace: 'nowrap', alignSelf: 'flex-end' }}>
            Filter
          </button>

          {/* Clear */}
          {(search || statusFilter || dateFilter) && (
            <button type="button" onClick={() => { setSearch(''); setStatusFilter(''); setDateFilter(''); }}
              style={{ background: '#f8fafc', color: '#64748b', border: '1.5px solid #e2e8f0', padding: '.55rem 1rem', borderRadius: 8, fontSize: '.85rem', cursor: 'pointer', fontFamily: "'Segoe UI', sans-serif", whiteSpace: 'nowrap', alignSelf: 'flex-end' }}>
              Clear
            </button>
          )}
        </div>
      </div>

      {/* ── Main Card ── */}
      <div style={{ background: '#fff', borderRadius: 16, padding: '1.5rem', boxShadow: '0 1px 4px rgba(0,0,0,.05)', border: '1px solid #f0f4f8' }}>

        {/* Card top row */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '.75rem' }}>
          <span style={{ fontWeight: 700, fontSize: '1.05rem', color: '#0f172a' }}>
            All Bookings ({visible.length})
          </span>
          <button type="button" onClick={() => setShowNewModal(true)}
            style={{ background: '#2563eb', color: '#fff', border: 'none', padding: '.5rem 1.25rem', borderRadius: 8, fontFamily: "'Segoe UI', sans-serif", fontSize: '.875rem', fontWeight: 700, cursor: 'pointer', whiteSpace: 'nowrap' }}>
            + New booking
          </button>
        </div>

        {/* ── Table ── */}
        {appointments.length === 0
          ? <p style={{ color: '#94a3b8', textAlign: 'center', padding: '3rem' }}>No appointments found.</p>
          : visible.length === 0
            ? <p style={{ color: '#94a3b8', textAlign: 'center', padding: '3rem' }}>No results match your filters.</p>
            : (
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 680 }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                      {['ID','Customer','Service','Mechanic','Date','Amount','Status'].map(h => (
                        <th key={h} style={thSt}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {visible.map((appt, i) => renderRow(appt, i + 1))}
                  </tbody>
                </table>
              </div>
            )
        }
      </div>
    </div>
  );
};

export default ViewBooking;
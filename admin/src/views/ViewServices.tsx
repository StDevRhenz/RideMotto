import React, { useState, useEffect } from 'react';
import { getAllServices, updateService, createService } from '../services/service.Service';
import type { Service, ISelectServiceResponse } from '@/types/services.type';

/* ─────────────────────────────────────────────
   Helpers
───────────────────────────────────────────── */
const formatPrice = (price: Service['price']) => {
  if (price === null || price === undefined || price === '') return '—';
  const num = typeof price === 'number' ? price : parseFloat(String(price));
  return isNaN(num) ? '—' : `₱${num.toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};

const formatDate = (d?: string) => {
  if (!d) return '—';
  try {
    const dt = new Date(d);
    return isNaN(dt.getTime()) ? '—' : dt.toLocaleDateString('en-PH', { year: 'numeric', month: 'short', day: 'numeric' });
  } catch { return '—'; }
};

const getImageUrl = (url?: string) => {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  const base = import.meta.env.VITE_UPLOADS_URL || 'http://localhost:5000';
  return `${base}${url.startsWith('/') ? url : '/' + url}`;
};

/* ─────────────────────────────────────────────
   Shared styles (matches other pages)
───────────────────────────────────────────── */
const labelSt: React.CSSProperties = {
  fontSize: '.68rem', fontWeight: 700, textTransform: 'uppercase',
  letterSpacing: '.06em', color: '#94a3b8', marginBottom: '.3rem',
};
const inputSt: React.CSSProperties = {
  width: '100%', border: '1.5px solid #e8edf2', borderRadius: '8px',
  padding: '.45rem .7rem', fontFamily: "'Segoe UI', sans-serif",
  fontSize: '.875rem', color: '#1e293b', background: '#f8fafc', outline: 'none',
  boxSizing: 'border-box' as const,
};
const selectSt: React.CSSProperties = { ...inputSt, cursor: 'pointer' };
const thSt: React.CSSProperties = {
  padding: '.65rem 1rem', fontWeight: 600, fontSize: '.78rem',
  color: '#94a3b8', textAlign: 'left', whiteSpace: 'nowrap',
  borderBottom: '1px solid #f1f5f9', background: 'transparent',
};
const tdSt: React.CSSProperties = {
  padding: '.75rem 1rem', fontSize: '.875rem', verticalAlign: 'middle',
  borderBottom: '1px solid #f8fafc',
};

/* ─────────────────────────────────────────────
   Badges
───────────────────────────────────────────── */
const AvailBadge: React.FC<{ val?: boolean }> = ({ val }) => (
  <span style={{
    display: 'inline-block', padding: '3px 10px', borderRadius: '99px',
    fontSize: '.72rem', fontWeight: 700,
    background: val ? '#dcfce7' : '#fee2e2',
    color: val ? '#166534' : '#991b1b',
    whiteSpace: 'nowrap',
  }}>
    {val ? 'Available' : 'Unavailable'}
  </span>
);

/* ─────────────────────────────────────────────
   Component
───────────────────────────────────────────── */
const ViewServices: React.FC = () => {
  const [services, setServices]     = useState<Service[]>([]);
  const [loading, setLoading]       = useState(false);
  const [error, setError]           = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [editForm, setEditForm]     = useState<Partial<Service>>({});
  const [search, setSearch]         = useState('');
  const [availFilter, setAvailFilter] = useState('');
  const [sortOrder, setSortOrder]   = useState<'asc' | 'desc'>('asc');
  const [showModal, setShowModal]   = useState(false);
  const [newService, setNewService] = useState({
    name: '', description: '', price: '', availability: true, image_url: '',
  });

  const fetchServices = async () => {
    setLoading(true); setError(null);
    try {
      const res: ISelectServiceResponse = await getAllServices();
      setServices(res.services ?? []);
    } catch (err: any) {
      setError(err.message || 'Error fetching services');
    } finally { setLoading(false); }
  };

  useEffect(() => { fetchServices(); }, []);

  /* ── Open row → init edit form ── */
  const openRow = (s: Service) => {
    if (expandedId !== s.service_id) {
      setEditForm({ name: s.name, description: s.description, price: s.price, availability: s.availability });
    }
    setExpandedId(prev => prev === s.service_id ? null : s.service_id ?? null);
  };

  /* ── Save edit ── */
  const saveEdit = async (serviceId: number) => {
    try {
      await updateService({ service_id: serviceId, ...editForm });
      setExpandedId(null);
      fetchServices();
    } catch (err: any) {
      alert('Failed to update service: ' + err.message);
    }
  };

  /* ── Create service ── */
  const handleCreate = async () => {
    if (!newService.name || !newService.description || !newService.price) {
      alert('Please fill in all required fields'); return;
    }
    try {
      await createService({ ...newService, price: parseFloat(newService.price), image_url: newService.image_url || undefined });
      setShowModal(false);
      setNewService({ name: '', description: '', price: '', availability: true, image_url: '' });
      fetchServices();
    } catch (err: any) {
      alert('Failed to create service: ' + err.message);
    }
  };

  /* ── Filters ── */
  const visible = services.filter(s => {
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      if (!s.name?.toLowerCase().includes(q) && !s.description?.toLowerCase().includes(q) && !String(s.service_id).includes(q)) return false;
    }
    if (availFilter !== '') {
      const want = availFilter === 'true';
      if (s.availability !== want) return false;
    }
    return true;
  }).sort((a, b) =>
    sortOrder === 'asc' ? (a.service_id ?? 0) - (b.service_id ?? 0) : (b.service_id ?? 0) - (a.service_id ?? 0)
  );

  /* ─────────────────────────────────────────────
     EXPANDED DETAIL PANEL
  ───────────────────────────────────────────── */
  const renderDetailPanel = (s: Service) => (
    <tr key={`detail-${s.service_id}`}>
      <td colSpan={6} style={{ padding: 0, borderBottom: '1px solid #f1f5f9' }}>
        <div style={{ background: '#f8fafc', padding: '1.25rem 1.5rem', display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(190px,1fr))', gap: '1rem 1.5rem', borderTop: '1px dashed #e2e8f0' }}>

          {/* Image preview */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: '#f1f5f9', borderRadius: 8, minHeight: 100, padding: '.5rem' }}>
            {s.image_url ? (
              <img src={getImageUrl(s.image_url)} alt={s.name}
                style={{ width: '100%', maxWidth: 100, height: 100, objectFit: 'cover', borderRadius: 7 }}
                onError={e => { e.currentTarget.style.display = 'none'; }} />
            ) : (
              <span style={{ fontSize: '.78rem', color: '#94a3b8' }}>No image</span>
            )}
          </div>

          {/* Name */}
          <div>
            <div style={labelSt}>Service Name</div>
            <input style={inputSt} value={String(editForm.name ?? '')}
              onChange={e => setEditForm({ ...editForm, name: e.target.value })} />
          </div>

          {/* Price */}
          <div>
            <div style={labelSt}>Price (₱)</div>
            <input type="number" step="0.01" style={inputSt} value={String(editForm.price ?? '')}
              onChange={e => setEditForm({ ...editForm, price: e.target.value })} />
          </div>

          {/* Availability */}
          <div>
            <div style={labelSt}>Availability</div>
            <select style={selectSt} value={editForm.availability ? 'true' : 'false'}
              onChange={e => setEditForm({ ...editForm, availability: e.target.value === 'true' })}>
              <option value="true">Available</option>
              <option value="false">Unavailable</option>
            </select>
          </div>

          {/* Description */}
          <div style={{ gridColumn: 'span 2' }}>
            <div style={labelSt}>Description</div>
            <textarea style={{ ...inputSt, minHeight: 72, resize: 'vertical' }}
              value={String(editForm.description ?? '')}
              onChange={e => setEditForm({ ...editForm, description: e.target.value })} />
          </div>

          {/* Created at */}
          <div>
            <div style={labelSt}>Created At</div>
            <div style={{ fontSize: '.875rem', color: '#64748b' }}>{formatDate(s.created_at)}</div>
          </div>

        </div>

        {/* Actions */}
        <div style={{ padding: '0 1.5rem 1.25rem', display: 'flex', gap: '.5rem', background: '#f8fafc' }}>
          <button type="button"
            style={{ background: '#2563eb', color: '#fff', border: 'none', padding: '6px 20px', borderRadius: 7, fontSize: '.85rem', fontWeight: 700, cursor: 'pointer', fontFamily: "'Segoe UI', sans-serif" }}
            onClick={() => saveEdit(s.service_id!)}>
            Save Changes
          </button>
          <button type="button"
            style={{ background: '#fff', color: '#374151', border: '1.5px solid #e2e8f0', padding: '6px 16px', borderRadius: 7, fontSize: '.85rem', cursor: 'pointer', fontFamily: "'Segoe UI', sans-serif" }}
            onClick={() => setExpandedId(null)}>
            Cancel
          </button>
        </div>
      </td>
    </tr>
  );

  /* ── Main row ── */
  const renderRow = (s: Service, rowNum: number) => {
    const isExpanded = expandedId === s.service_id;
    return (
      <React.Fragment key={s.service_id ?? s.name}>
        <tr
          style={{ background: isExpanded ? '#f0f7ff' : '#fff', cursor: 'pointer', transition: 'background .12s' }}
          onClick={() => openRow(s)}
          onMouseEnter={e => { if (!isExpanded) (e.currentTarget as HTMLElement).style.background = '#f8fafc'; }}
          onMouseLeave={e => { if (!isExpanded) (e.currentTarget as HTMLElement).style.background = '#fff'; }}
        >
          {/* ID */}
          <td style={{ ...tdSt, color: '#94a3b8', fontSize: '.78rem', fontWeight: 700, width: 56, cursor: 'pointer', userSelect: 'none' }}
            onClick={e => { e.stopPropagation(); setSortOrder(p => p === 'asc' ? 'desc' : 'asc'); }}>
            #{s.service_id ?? rowNum}
          </td>

          {/* Image */}
          <td style={tdSt}>
            {s.image_url ? (
              <img src={getImageUrl(s.image_url)} alt={s.name}
                style={{ width: 40, height: 40, objectFit: 'cover', borderRadius: 6, display: 'block' }}
                onError={e => { e.currentTarget.style.display = 'none'; }} />
            ) : (
              <div style={{ width: 40, height: 40, borderRadius: 6, background: '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <span style={{ fontSize: '.65rem', color: '#cbd5e1' }}>—</span>
              </div>
            )}
          </td>

          {/* Name */}
          <td style={tdSt}>
            <span style={{ fontWeight: 600, color: '#0f172a' }}>{s.name}</span>
          </td>

          {/* Description */}
          <td style={{ ...tdSt, color: '#64748b', maxWidth: 260, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontSize: '.85rem' }}>
            {s.description ?? '—'}
          </td>

          {/* Price */}
          <td style={{ ...tdSt, fontWeight: 700, color: '#0f172a', whiteSpace: 'nowrap' }}>
            {formatPrice(s.price)}
          </td>

          {/* Availability */}
          <td style={tdSt}><AvailBadge val={s.availability} /></td>
        </tr>
        {isExpanded && renderDetailPanel(s)}
      </React.Fragment>
    );
  };

  /* ─────────────────────────────────────────────
     RENDER
  ───────────────────────────────────────────── */
  return (
    <div style={{ fontFamily: "'Segoe UI', sans-serif", background: '#f5f7fa', minHeight: '100vh', color: '#0f172a', padding: '1.5rem' }}>

      {/* ── Add Service Modal ── */}
      {showModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(15,23,42,.45)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}
          onClick={() => setShowModal(false)}>
          <div style={{ background: '#fff', borderRadius: 16, padding: '2rem', width: 480, maxHeight: '90vh', overflowY: 'auto', boxShadow: '0 24px 64px rgba(0,0,0,.15)' }}
            onClick={e => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
              <div>
                <div style={{ fontWeight: 700, fontSize: '1.05rem', color: '#0f172a' }}>Add New Service</div>
                <div style={{ fontSize: '.78rem', color: '#94a3b8', marginTop: 3 }}>Fill in the details below.</div>
              </div>
              <button type="button" style={{ background: 'none', border: 'none', fontSize: '1.1rem', cursor: 'pointer', color: '#94a3b8' }} onClick={() => setShowModal(false)}>✕</button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div style={{ gridColumn: '1 / -1' }}>
                <div style={labelSt}>Service Name *</div>
                <input style={inputSt} value={newService.name} onChange={e => setNewService({ ...newService, name: e.target.value })} placeholder="e.g. Oil Change" />
              </div>
              <div>
                <div style={labelSt}>Price *</div>
                <input type="number" step="0.01" style={inputSt} value={newService.price} onChange={e => setNewService({ ...newService, price: e.target.value })} placeholder="0.00" />
              </div>
              <div>
                <div style={labelSt}>Availability</div>
                <select style={selectSt} value={newService.availability ? 'true' : 'false'} onChange={e => setNewService({ ...newService, availability: e.target.value === 'true' })}>
                  <option value="true">Available</option>
                  <option value="false">Unavailable</option>
                </select>
              </div>
              <div style={{ gridColumn: '1 / -1' }}>
                <div style={labelSt}>Description *</div>
                <textarea style={{ ...inputSt, minHeight: 80, resize: 'vertical' }} value={newService.description} onChange={e => setNewService({ ...newService, description: e.target.value })} />
              </div>
              <div style={{ gridColumn: '1 / -1' }}>
                <div style={labelSt}>Image URL (Optional)</div>
                <input style={inputSt} value={newService.image_url} onChange={e => setNewService({ ...newService, image_url: e.target.value })} placeholder="https://… or /uploads/…" />
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '.5rem', marginTop: '1.5rem' }}>
              <button type="button" onClick={() => setShowModal(false)}
                style={{ background: '#fff', color: '#374151', border: '1.5px solid #e2e8f0', padding: '8px 18px', borderRadius: 8, fontSize: '.875rem', cursor: 'pointer', fontFamily: "'Segoe UI', sans-serif" }}>
                Cancel
              </button>
              <button type="button" onClick={handleCreate}
                style={{ background: '#2563eb', color: '#fff', border: 'none', padding: '8px 22px', borderRadius: 8, fontSize: '.875rem', fontWeight: 700, cursor: 'pointer', fontFamily: "'Segoe UI', sans-serif" }}>
                Create Service
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Filter Card ── */}
      <div style={{ background: '#fff', borderRadius: 16, padding: '1.25rem 1.5rem', marginBottom: '1.25rem', boxShadow: '0 1px 4px rgba(0,0,0,.05)', border: '1px solid #f0f4f8' }}>
        <div style={{ display: 'flex', gap: '1.25rem', flexWrap: 'wrap', alignItems: 'flex-end' }}>

          {/* Search */}
          <div style={{ flex: 2, minWidth: 180 }}>
            <div style={{ fontSize: '.78rem', fontWeight: 600, color: '#374151', marginBottom: '.4rem' }}>Search</div>
            <input type="text" placeholder="Search services…" value={search} onChange={e => setSearch(e.target.value)}
              style={{ ...inputSt, background: '#f8fafc' }} />
          </div>

          {/* Availability */}
          <div style={{ flex: 1, minWidth: 140 }}>
            <div style={{ fontSize: '.78rem', fontWeight: 600, color: '#374151', marginBottom: '.4rem' }}>Availability</div>
            <select value={availFilter} onChange={e => setAvailFilter(e.target.value)} style={{ ...selectSt, background: '#f8fafc' }}>
              <option value="">All</option>
              <option value="true">Available</option>
              <option value="false">Unavailable</option>
            </select>
          </div>

          {/* Filter button */}
          <button type="button"
            style={{ background: '#2563eb', color: '#fff', border: 'none', padding: '.55rem 1.75rem', borderRadius: 8, fontSize: '.9rem', fontWeight: 700, cursor: 'pointer', fontFamily: "'Segoe UI', sans-serif", whiteSpace: 'nowrap', alignSelf: 'flex-end' }}>
            Filter
          </button>

          {/* Clear */}
          {(search || availFilter) && (
            <button type="button" onClick={() => { setSearch(''); setAvailFilter(''); }}
              style={{ background: '#f8fafc', color: '#64748b', border: '1.5px solid #e2e8f0', padding: '.55rem 1rem', borderRadius: 8, fontSize: '.85rem', cursor: 'pointer', fontFamily: "'Segoe UI', sans-serif", whiteSpace: 'nowrap', alignSelf: 'flex-end' }}>
              Clear
            </button>
          )}
        </div>
      </div>

      {/* ── Main Card ── */}
      <div style={{ background: '#fff', borderRadius: 16, padding: '1.5rem', boxShadow: '0 1px 4px rgba(0,0,0,.05)', border: '1px solid #f0f4f8' }}>

        {/* Card header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '.75rem' }}>
          <span style={{ fontWeight: 700, fontSize: '1.05rem', color: '#0f172a' }}>
            All Services ({visible.length})
          </span>
          <button type="button" onClick={() => setShowModal(true)}
            style={{ background: '#2563eb', color: '#fff', border: 'none', padding: '.5rem 1.25rem', borderRadius: 8, fontFamily: "'Segoe UI', sans-serif", fontSize: '.875rem', fontWeight: 700, cursor: 'pointer', whiteSpace: 'nowrap' }}>
            + Add Service
          </button>
        </div>

        {error && <p style={{ color: '#dc2626', marginBottom: '1rem', fontSize: '.875rem' }}>{error}</p>}

        {/* Table */}
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 580 }}>
            <thead>
              <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                {['ID ↕', 'Image', 'Name', 'Description', 'Price', 'Availability'].map((h, i) => (
                  <th key={h} style={{ ...thSt, cursor: i === 0 ? 'pointer' : 'default' }}
                    onClick={i === 0 ? () => setSortOrder(p => p === 'asc' ? 'desc' : 'asc') : undefined}>
                    {i === 0 ? `ID ${sortOrder === 'asc' ? '↑' : '↓'}` : h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading && <tr><td colSpan={6} style={{ ...tdSt, textAlign: 'center', color: '#94a3b8', padding: '3rem' }}>Loading…</td></tr>}
              {!loading && services.length === 0 && <tr><td colSpan={6} style={{ ...tdSt, textAlign: 'center', color: '#94a3b8', padding: '3rem' }}>No services found.</td></tr>}
              {!loading && services.length > 0 && visible.length === 0 && <tr><td colSpan={6} style={{ ...tdSt, textAlign: 'center', color: '#94a3b8', padding: '3rem' }}>No results match your filters.</td></tr>}
              {visible.map((s, i) => renderRow(s, i + 1))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ViewServices;
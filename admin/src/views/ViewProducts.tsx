/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState, useEffect } from 'react';
import { getAllProduct, updateProduct, createProduct } from '../services/productService';
import type { IProduct, ISelectProductResponse } from '@/types/products.type';

/* ─────────────────────────────────────────────
   Helpers
───────────────────────────────────────────── */
const formatPrice = (price: IProduct['price']) => {
  if (price === null || price === undefined || price === '') return '—';
  const num = typeof price === 'number' ? price : parseFloat(String(price));
  return isNaN(num) ? '—' : `₱${num.toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};

const formatDate = (d?: string | Date) => {
  if (!d) return '—';
  try {
    const dateObj = typeof d === 'string' ? new Date(d) : d;
    if (isNaN(dateObj.getTime())) return '—';
    return dateObj.toLocaleDateString('en-PH', { year: 'numeric', month: 'short', day: 'numeric' });
  } catch { return '—'; }
};

const getImageUrl = (url?: string) => {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  const base = import.meta.env.VITE_UPLOADS_URL || 'http://localhost:5000';
  return `${base}${url.startsWith('/') ? url : '/' + url}`;
};

const CATEGORIES = ['Engine', 'Brakes', 'Suspension', 'Electrical', 'Body', 'Tires', 'Accessories', 'Other'];

/* ─────────────────────────────────────────────
   Component
───────────────────────────────────────────── */
const ViewProducts: React.FC = () => {
  const [products, setProducts]       = useState<IProduct[]>([]);
  const [loading, setLoading]         = useState(false);
  const [error, setError]             = useState<string | null>(null);
  const [expandedId, setExpandedId]   = useState<number | null>(null);
  const [editForm, setEditForm]       = useState<Partial<IProduct>>({});
  const [search, setSearch]           = useState('');
  const [catFilter, setCatFilter]     = useState('');
  const [availFilter, setAvailFilter] = useState('');
  const [sortOrder, setSortOrder]     = useState<'asc' | 'desc'>('asc');
  const [showModal, setShowModal]     = useState(false);
  const [newProduct, setNewProduct]   = useState({
    productname: '', description: '', price: '',
    category: '', availability: true, image_url: '',
  });

  const fetchProducts = async () => {
    setLoading(true); setError(null);
    try {
      const res: ISelectProductResponse = await getAllProduct();
      setProducts(res.products ?? []);
    } catch (err: any) {
      setError(err.message || 'Error fetching products');
    } finally { setLoading(false); }
  };

  useEffect(() => { fetchProducts(); }, []);

  /* ── Open row → init edit form ── */
  const openRow = (p: IProduct) => {
    if (expandedId !== p.product_id) {
      setEditForm({
        productname:  p.productname,
        description:  p.description,
        price:        p.price,
        category:     p.category,
        availability: p.availability,
      });
    }
    setExpandedId(prev => prev === p.product_id ? null : p.product_id);
  };

  /* ── Save edits ── */
  const saveEdit = async (productId: number) => {
    try {
      await updateProduct({ user_id: 1, product_id: productId, ...editForm });
      setExpandedId(null);
      fetchProducts();
    } catch (err: any) {
      alert('Failed to update product: ' + err.message);
    }
  };

  /* ── Create product ── */
  const handleCreate = async () => {
    if (!newProduct.productname || !newProduct.description || !newProduct.price || !newProduct.category) {
      alert('Please fill in all required fields');
      return;
    }
    try {
      await createProduct({ ...newProduct, price: parseFloat(newProduct.price), image_url: newProduct.image_url || undefined });
      setShowModal(false);
      setNewProduct({ productname: '', description: '', price: '', category: '', availability: true, image_url: '' });
      fetchProducts();
    } catch (err: any) {
      alert('Failed to create product: ' + err.message);
    }
  };

  /* ── Filters ── */
  const visible = products.filter(p => {
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      if (
        !p.productname?.toLowerCase().includes(q) &&
        !p.description?.toLowerCase().includes(q) &&
        !p.category?.toLowerCase().includes(q) &&
        !String(p.product_id).includes(q)
      ) return false;
    }
    if (catFilter && p.category !== catFilter) return false;
    if (availFilter !== '') {
      const want = availFilter === 'true';
      if (p.availability !== want) return false;
    }
    return true;
  }).sort((a, b) =>
    sortOrder === 'asc' ? a.product_id - b.product_id : b.product_id - a.product_id
  );

  /* ─── Micro-styles ─── */
  const labelStyle: React.CSSProperties = {
    fontSize: '.68rem', fontWeight: 700, textTransform: 'uppercase',
    letterSpacing: '.06em', color: '#94a3b8', marginBottom: '.3rem',
  };
  const inputStyle: React.CSSProperties = {
    width: '100%', border: '1.5px solid #e8edf2', borderRadius: '8px',
    padding: '.45rem .7rem', fontFamily: "'Segoe UI', sans-serif",
    fontSize: '.875rem', color: '#1e293b', background: '#fff', outline: 'none',
    boxSizing: 'border-box' as const,
  };
  const selectStyle: React.CSSProperties = { ...inputStyle, cursor: 'pointer' };
  const thStyle: React.CSSProperties = {
    padding: '.65rem 1rem', fontWeight: 600, fontSize: '.78rem',
    color: '#94a3b8', textAlign: 'left', whiteSpace: 'nowrap',
    borderBottom: '1px solid #f1f5f9', background: 'transparent',
  };
  const tdStyle: React.CSSProperties = {
    padding: '.75rem 1rem', fontSize: '.875rem', verticalAlign: 'middle',
    borderBottom: '1px solid #f8fafc',
  };

  /* ─── Availability badge ─── */
  const AvailBadge = ({ val }: { val?: boolean }) => (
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

  /* ─── Category badge ─── */
  const CatBadge = ({ cat }: { cat?: string }) => (
    <span style={{
      display: 'inline-block', padding: '2px 9px', borderRadius: '99px',
      fontSize: '.72rem', fontWeight: 600,
      background: '#f1f5f9', color: '#475569',
      whiteSpace: 'nowrap',
    }}>
      {cat ?? '—'}
    </span>
  );

  /* ─── Expanded detail panel ─── */
  const renderDetailPanel = (p: IProduct) => (
    <tr key={`detail-${p.product_id}`}>
      <td colSpan={7} style={{ padding: 0, background: '#f8fafc', borderBottom: '2px solid #e2e8f0' }}>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(190px, 1fr))',
          gap: '1rem 1.5rem',
          padding: '1.25rem 1.5rem',
        }}>

          {/* Product image */}
          <div style={{ gridRow: 'span 2', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: '#f1f5f9', borderRadius: 8, minHeight: 120, padding: '.5rem' }}>
            {p.image_url ? (
              <img
                src={getImageUrl(p.image_url)}
                alt={p.productname}
                style={{ width: '100%', maxWidth: 120, height: 120, objectFit: 'cover', borderRadius: 7 }}
                onError={e => { e.currentTarget.style.display = 'none'; }}
              />
            ) : (
              <span style={{ fontSize: '.8rem', color: '#94a3b8' }}>No image</span>
            )}
          </div>

          {/* Name */}
          <div>
            <div style={labelStyle}>Product Name</div>
            <input
              style={inputStyle}
              value={String(editForm.productname ?? '')}
              onChange={e => setEditForm({ ...editForm, productname: e.target.value })}
            />
          </div>

          {/* Price */}
          <div>
            <div style={labelStyle}>Price (₱)</div>
            <input
              type="number"
              step="0.01"
              style={inputStyle}
              value={String(editForm.price ?? '')}
              onChange={e => setEditForm({ ...editForm, price: e.target.value })}
            />
          </div>

          {/* Category */}
          <div>
            <div style={labelStyle}>Category</div>
            <input
              list={`cat-list-${p.product_id}`}
              style={inputStyle}
              value={String(editForm.category ?? '')}
              onChange={e => setEditForm({ ...editForm, category: e.target.value })}
            />
            <datalist id={`cat-list-${p.product_id}`}>
              {CATEGORIES.map(c => <option key={c} value={c} />)}
            </datalist>
          </div>

          {/* Availability */}
          <div>
            <div style={labelStyle}>Availability</div>
            <select
              style={selectStyle}
              value={editForm.availability ? 'true' : 'false'}
              onChange={e => setEditForm({ ...editForm, availability: e.target.value === 'true' })}
            >
              <option value="true">Available</option>
              <option value="false">Unavailable</option>
            </select>
          </div>

          {/* Description */}
          <div style={{ gridColumn: 'span 2' }}>
            <div style={labelStyle}>Description</div>
            <textarea
              style={{ ...inputStyle, minHeight: 72, resize: 'vertical' }}
              value={String(editForm.description ?? '')}
              onChange={e => setEditForm({ ...editForm, description: e.target.value })}
            />
          </div>

          {/* Dates */}
          <div>
            <div style={labelStyle}>Created At</div>
            <div style={{ fontSize: '.875rem', color: '#64748b' }}>{formatDate(p.created_at)}</div>
          </div>
          <div>
            <div style={labelStyle}>Updated At</div>
            <div style={{ fontSize: '.875rem', color: '#64748b' }}>{formatDate(p.updated_at)}</div>
          </div>

        </div>

        {/* Actions */}
        <div style={{ padding: '0 1.5rem 1.25rem', display: 'flex', gap: '.5rem' }}>
          <button
            type="button"
            style={{ background: '#2563eb', color: '#fff', border: 'none', padding: '6px 20px', borderRadius: '6px', fontSize: '.85rem', fontWeight: 600, cursor: 'pointer', fontFamily: "'Segoe UI', sans-serif" }}
            onClick={() => saveEdit(p.product_id)}
          >
            Save Changes
          </button>
          <button
            type="button"
            style={{ background: '#fff', color: '#374151', border: '1px solid #d1d5db', padding: '6px 16px', borderRadius: '6px', fontSize: '.85rem', cursor: 'pointer', fontFamily: "'Segoe UI', sans-serif" }}
            onClick={() => setExpandedId(null)}
          >
            Cancel
          </button>
        </div>
      </td>
    </tr>
  );

  /* ─── Main row ─── */
  const renderRow = (p: IProduct) => {
    const isExpanded = expandedId === p.product_id;
    return (
      <React.Fragment key={p.product_id}>
        <tr
          style={{ borderBottom: isExpanded ? 'none' : '1px solid #f1f5f9', background: isExpanded ? '#f0f7ff' : '#fff', cursor: 'pointer', transition: 'background .12s' }}
          onClick={() => openRow(p)}
          onMouseEnter={e => { if (!isExpanded) (e.currentTarget as HTMLElement).style.background = '#f8fafc'; }}
          onMouseLeave={e => { if (!isExpanded) (e.currentTarget as HTMLElement).style.background = '#fff'; }}
        >
          {/* ID */}
          <td style={{ ...tdStyle, color: '#94a3b8', fontSize: '.78rem', fontWeight: 600 }}>
            #{p.product_id}
          </td>

          {/* Image */}
          <td style={tdStyle}>
            {p.image_url ? (
              <img
                src={getImageUrl(p.image_url)}
                alt={p.productname}
                style={{ width: 40, height: 40, objectFit: 'cover', borderRadius: 6, display: 'block' }}
                onError={e => { e.currentTarget.style.display = 'none'; }}
              />
            ) : (
              <div style={{ width: 40, height: 40, borderRadius: 6, background: '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <span style={{ fontSize: '.65rem', color: '#cbd5e1' }}>—</span>
              </div>
            )}
          </td>

          {/* Name */}
          <td style={tdStyle}>
            <span style={{ fontWeight: 600, color: '#0f172a' }}>{p.productname}</span>
          </td>

          {/* Description */}
          <td style={{ ...tdStyle, color: '#64748b', maxWidth: 240, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {p.description ?? '—'}
          </td>

          {/* Price */}
          <td style={{ ...tdStyle, fontWeight: 700, color: '#0f172a', whiteSpace: 'nowrap' }}>
            {formatPrice(p.price)}
          </td>

          {/* Category */}
          <td style={tdStyle}><CatBadge cat={p.category} /></td>

          {/* Availability */}
          <td style={tdStyle}><AvailBadge val={p.availability} /></td>
        </tr>
        {isExpanded && renderDetailPanel(p)}
      </React.Fragment>
    );
  };

  /* ─── Render ─── */
  return (
    <div style={{ fontFamily: "'Segoe UI', sans-serif", background: '#f5f7fa', minHeight: '100vh', color: '#0f172a', padding: '1.5rem' }}>

      {/* ── Add Product Modal ── */}
      {showModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(15,23,42,.45)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}
          onClick={() => setShowModal(false)}>
          <div style={{ background: '#fff', borderRadius: 16, padding: '2rem', width: 480, maxHeight: '90vh', overflowY: 'auto', boxShadow: '0 24px 64px rgba(0,0,0,.15)' }}
            onClick={e => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <div>
                <div style={{ fontWeight: 700, fontSize: '1.05rem', color: '#0f172a' }}>Add New Product</div>
                <div style={{ fontSize: '.78rem', color: '#94a3b8', marginTop: 3 }}>Fill in the details below.</div>
              </div>
              <button type="button" style={{ background: 'none', border: 'none', fontSize: '1.1rem', cursor: 'pointer', color: '#94a3b8' }} onClick={() => setShowModal(false)}>✕</button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              {([
                { label: 'Product Name *', key: 'productname', type: 'text'   },
                { label: 'Price *',        key: 'price',       type: 'number' },
                { label: 'Category *',     key: 'category',    type: 'text'   },
                { label: 'Image URL',      key: 'image_url',   type: 'text'   },
              ] as { label: string; key: string; type: string }[]).map(({ label, key, type }) => (
                <div key={key}>
                  <div style={{ ...labelStyle, fontSize: '.7rem', marginBottom: '.35rem' }}>{label}</div>
                  <input type={type} style={{ ...inputStyle, background: '#f8fafc' }}
                    value={String((newProduct as any)[key])}
                    onChange={e => setNewProduct({ ...newProduct, [key]: e.target.value })} />
                </div>
              ))}
              <div style={{ gridColumn: '1 / -1' }}>
                <div style={{ ...labelStyle, fontSize: '.7rem', marginBottom: '.35rem' }}>Description *</div>
                <textarea style={{ ...inputStyle, background: '#f8fafc', minHeight: 72, resize: 'vertical' }}
                  value={newProduct.description} onChange={e => setNewProduct({ ...newProduct, description: e.target.value })} />
              </div>
              <div style={{ gridColumn: '1 / -1' }}>
                <div style={{ ...labelStyle, fontSize: '.7rem', marginBottom: '.35rem' }}>Availability</div>
                <select style={{ ...selectStyle, background: '#f8fafc' }}
                  value={newProduct.availability ? 'true' : 'false'}
                  onChange={e => setNewProduct({ ...newProduct, availability: e.target.value === 'true' })}>
                  <option value="true">Available</option>
                  <option value="false">Unavailable</option>
                </select>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '.5rem', justifyContent: 'flex-end', marginTop: '1.5rem' }}>
              <button type="button" onClick={() => setShowModal(false)}
                style={{ background: '#fff', color: '#374151', border: '1.5px solid #e2e8f0', padding: '8px 18px', borderRadius: 8, fontSize: '.875rem', cursor: 'pointer', fontFamily: "'Segoe UI', sans-serif" }}>
                Cancel
              </button>
              <button type="button" onClick={handleCreate}
                style={{ background: '#2563eb', color: '#fff', border: 'none', padding: '8px 22px', borderRadius: 8, fontSize: '.875rem', fontWeight: 700, cursor: 'pointer', fontFamily: "'Segoe UI', sans-serif" }}>
                Create Product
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
            <input type="text" placeholder="Search products…" value={search} onChange={e => setSearch(e.target.value)}
              style={{ ...inputStyle, background: '#f8fafc' }} />
          </div>

          {/* Category */}
          <div style={{ flex: 1, minWidth: 140 }}>
            <div style={{ fontSize: '.78rem', fontWeight: 600, color: '#374151', marginBottom: '.4rem' }}>Category</div>
            <select value={catFilter} onChange={e => setCatFilter(e.target.value)}
              style={{ ...selectStyle, background: '#f8fafc' }}>
              <option value="">All Categories</option>
              {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>

          {/* Availability */}
          <div style={{ flex: 1, minWidth: 140 }}>
            <div style={{ fontSize: '.78rem', fontWeight: 600, color: '#374151', marginBottom: '.4rem' }}>Availability</div>
            <select value={availFilter} onChange={e => setAvailFilter(e.target.value)}
              style={{ ...selectStyle, background: '#f8fafc' }}>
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
          {(search || catFilter || availFilter) && (
            <button type="button" onClick={() => { setSearch(''); setCatFilter(''); setAvailFilter(''); }}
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
            All Products ({visible.length})
          </span>
          <button type="button" onClick={() => setShowModal(true)}
            style={{ background: '#2563eb', color: '#fff', border: 'none', padding: '.5rem 1.25rem', borderRadius: 8, fontFamily: "'Segoe UI', sans-serif", fontSize: '.875rem', fontWeight: 700, cursor: 'pointer', whiteSpace: 'nowrap' }}>
            + Add Product
          </button>
        </div>

        {error && <p style={{ color: '#dc2626', marginBottom: '1rem', fontSize: '.875rem' }}>{error}</p>}

        {/* Table */}
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 640 }}>
            <thead>
              <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                {['ID', 'Image', 'Name', 'Description', 'Price', 'Category', 'Availability'].map(h => (
                  h === 'ID' ? (
                    <th key={h}
                      style={{ ...thStyle, cursor: 'pointer', userSelect: 'none' }}
                      onClick={() => setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc')}>
                      ID {sortOrder === 'asc' ? '↑' : '↓'}
                    </th>
                  ) : (
                    <th key={h} style={thStyle}>{h}</th>
                  )
                ))}
              </tr>
            </thead>
            <tbody>
              {loading && <tr><td colSpan={7} style={{ ...tdStyle, textAlign: 'center', color: '#94a3b8', padding: '3rem' }}>Loading…</td></tr>}
              {!loading && products.length === 0 && <tr><td colSpan={7} style={{ ...tdStyle, textAlign: 'center', color: '#94a3b8', padding: '3rem' }}>No products found.</td></tr>}
              {!loading && products.length > 0 && visible.length === 0 && <tr><td colSpan={7} style={{ ...tdStyle, textAlign: 'center', color: '#94a3b8', padding: '3rem' }}>No results match your filters.</td></tr>}
              {visible.map(p => renderRow(p))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ViewProducts;
import React, { useState, useEffect, useRef, useCallback } from 'react';
import toast from 'react-hot-toast';
import { 
  Search, 
  Plus, 
  Filter, 
  Package,
  Image as ImageIcon,
  CheckCircle2,
  XCircle
} from 'lucide-react';
import { getAllProduct, updateProduct, createProduct } from '../services/productService';
import type { DiscountType, IProduct, ISelectProductResponse } from '@/types/products.type';
import { getImageUrl} from "@/utils/Helpers";
import DataPoller from '@/components/DataPoller';
import Loading from '@/components/Loading';
import ImageCropDropzone, { type ImageCropDropzoneHandle } from '@/components/ProfileImageUploader';
import { useAuthStore } from '@/store/authStore';
/* ─────────────────────────────────────────────
   Helpers
───────────────────────────────────────────── */
const formatPrice = (price: IProduct['price']) => {
  if (price === null || price === undefined || price === '') return '—';
  const num = typeof price === 'number' ? price : parseFloat(String(price));
  return isNaN(num) ? '—' : `₱${num.toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};


const toNumber = (value: number | string | undefined | null) => {
  if (value === null || value === undefined || value === '') return 0;
  const parsed = typeof value === 'number' ? value : parseFloat(String(value));
  return Number.isFinite(parsed) ? parsed : 0;
};

const getDiscountedPrice = (item: Pick<IProduct, 'price' | 'discount_type' | 'discount_value'>) => {
  const price = toNumber(item.price);
  const discountValue = toNumber(item.discount_value);

  if (!item.discount_type || item.discount_type === 'none' || discountValue <= 0) return price;
  if (item.discount_type === 'percentage') return Math.max(0, price - (price * discountValue / 100));
  return Math.max(0, price - discountValue);
};

const hasDiscount = (item: Pick<IProduct, 'discount_type' | 'discount_value'>) => {
  return Boolean(item.discount_type && item.discount_type !== 'none' && toNumber(item.discount_value) > 0);
};

const formatDiscountLabel = (item: Pick<IProduct, 'discount_type' | 'discount_value'>) => {
  if (!hasDiscount(item)) return 'No sale';
  const value = toNumber(item.discount_value);
  return item.discount_type === 'percentage' ? `${value}% off` : `${formatPrice(value)} off`;
};

const ITEMS_PER_PAGE = 8;
type ProductSortConfig = {
  field: 'product_id' | 'productname' | 'created_at' | 'price';
  order: 'asc' | 'desc';
};

const getErrorMessage = (err: unknown, fallback: string) =>
  err instanceof Error && err.message ? err.message : fallback;

/* ─────────────────────────────────────────────
   Component
───────────────────────────────────────────── */
const ViewProducts: React.FC = () => {
  const user = useAuthStore((state) => state.user);
  const [products, setProducts]       = useState<IProduct[]>([]);
  const [categories, setCategories]   = useState<string[]>([]);
  const [loading, setLoading]         = useState(false);
  const [error, setError]             = useState<string | null>(null);
  const [search, setSearch]           = useState('');
  const [catFilter, setCatFilter]     = useState('');
  const [availFilter, setAvailFilter] = useState('');
  const [sortConfig, setSortConfig] = useState<ProductSortConfig>({ field: 'product_id', order: 'asc' });
  const [currentPage, setCurrentPage] = useState(0);
  const [hoveredProductId, setHoveredProductId] = useState<number | null>(null);
  
  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSortModalOpen, setIsSortModalOpen] = useState(false);
  const sortPopoverRef = useRef<HTMLDivElement>(null);
  const sortButtonRef = useRef<HTMLButtonElement>(null);

  const [modalMode, setModalMode]     = useState<'create' | 'edit'>('create');
  const [editingProduct, setEditingProduct] = useState<IProduct | null>(null);
  
  // Form state
  const [form, setForm] = useState({
    productname: '',
    description: '',
    price: '',
    discount_type: 'none' as DiscountType,
    discount_value: '',
    category: '',
    availability: true,
    image_url: '',
    quantity: 0,
  });
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const cropRef = useRef<ImageCropDropzoneHandle>(null);
  const [isCustomCategory, setIsCustomCategory] = useState(false);
  const [customCategory, setCustomCategory] = useState('');

  const fetchProducts = useCallback(async (isBackground = false) => {
    if (!isBackground) setLoading(true); 
    setError(null);
    try {
      const res: ISelectProductResponse = await getAllProduct();
      const fetchedProducts = res.products ?? [];
      setProducts(fetchedProducts);

      // Derive unique categories from DB
      const uniqueCats = Array.from(new Set(fetchedProducts.map(p => p.category).filter(Boolean)));
      setCategories(uniqueCats.sort());

    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Error fetching products'));
    } finally { 
      if (!isBackground) setLoading(false); 
    }
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  useEffect(() => {
    return () => {
      if (previewUrl.startsWith('blob:')) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  useEffect(() => {
    setCurrentPage(0);
  }, [search, catFilter, availFilter]);

  // Handle click outside for sort popover
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        isSortModalOpen &&
        sortPopoverRef.current &&
        !sortPopoverRef.current.contains(event.target as Node) &&
        sortButtonRef.current &&
        !sortButtonRef.current.contains(event.target as Node)
      ) {
        setIsSortModalOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isSortModalOpen]);

  /* ── Modal Logic ── */
  const openCreateModal = () => {
    setModalMode('create');
    setEditingProduct(null);
    setForm({
      productname: '',
      description: '',
      price: '',
      discount_type: 'none',
      discount_value: '',
      category: '',
      availability: true,
      image_url: '',
      quantity: 0,
    });
    setSelectedFile(null);
    setPreviewUrl('');
    setIsCustomCategory(false);
    setCustomCategory('');
    setIsModalOpen(true);
  };

  const openEditModal = (p: IProduct) => {
    setModalMode('edit');
    setEditingProduct(p);
    setForm({
      productname: p.productname,
      description: p.description,
      price: String(p.price),
      discount_type: p.discount_type ?? 'none',
      discount_value: p.discount_type && p.discount_type !== 'none' ? String(p.discount_value ?? '') : '',
      category: p.category,
      availability: p.availability,
      image_url: p.image_url || '',
      quantity: p.quantity ?? 0,
    });
    setSelectedFile(null);
    setPreviewUrl(p.image_url ? getImageUrl(p.image_url) : '');
    // If the product's category isn't in the derived categories list, allow editing as custom
    setIsCustomCategory(p.category ? !categories.includes(p.category) : false);
    setCustomCategory(p.category ?? '');
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    cropRef.current?.clear();
    setSelectedFile(null);
    setPreviewUrl('');
    setIsCustomCategory(false);
    setCustomCategory('');
  };

  /* ── Save / Create ── */
  const handleSubmit = async () => {
    if (!form.productname || !form.description || !form.price || !form.category) {
      toast.error('Please fill in all required fields');
      return;
    }

    if (form.quantity < 0) {
      toast.error('Quantity cannot be negative');
      return;
    }

    const price = parseFloat(form.price);
    const discountValue = form.discount_type === 'none' ? 0 : parseFloat(form.discount_value);

    if (!Number.isFinite(price) || price < 0) {
      toast.error('Price must be a valid amount');
      return;
    }

    if (form.discount_type !== 'none') {
      if (!Number.isFinite(discountValue) || discountValue <= 0) {
        toast.error('Discount value must be greater than zero');
        return;
      }

      if (form.discount_type === 'percentage' && discountValue > 100) {
        toast.error('Percentage discount cannot be more than 100%');
        return;
      }
    }

    try {
      const processedImage = await cropRef.current?.getProcessedFile();
      const payload = {
        ...form,
        price,
        quantity: form.quantity,
        discount_value: discountValue,
        image_url: form.image_url || undefined,
        image: processedImage ?? selectedFile,
      };

      if (modalMode === 'create') {
        await createProduct(payload);
        toast.success('Product created successfully!');
      } else if (editingProduct) {
        if (!user?.user_id) {
          toast.error('Please sign in again before updating products.');
          return;
        }

        await updateProduct({ 
          user_id: user.user_id, 
          product_id: editingProduct.product_id, 
          ...payload 
        });
        toast.success('Product updated successfully!');
      }
      
      closeModal();
      fetchProducts();
    } catch (err: unknown) {
      toast.error('Action failed: ' + getErrorMessage(err, 'Please try again.'));
    }
  };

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
  }).sort((a, b) => {
    const { field, order } = sortConfig;
    let comparison = 0;

    if (field === 'product_id') {
      comparison = a.product_id - b.product_id;
    } else if (field === 'productname') {
      comparison = (a.productname || '').localeCompare(b.productname || '');
    } else if (field === 'price') {
      const pA = typeof a.price === 'number' ? a.price : parseFloat(String(a.price)) || 0;
      const pB = typeof b.price === 'number' ? b.price : parseFloat(String(b.price)) || 0;
      comparison = pA - pB;
    } else if (field === 'created_at') {
      const dA = a.created_at ? new Date(a.created_at).getTime() : 0;
      const dB = b.created_at ? new Date(b.created_at).getTime() : 0;
      comparison = dA - dB;
    }

    return order === 'asc' ? comparison : -comparison;
  });

  const totalPages = Math.ceil(visible.length / ITEMS_PER_PAGE);
  const safePage = Math.min(currentPage, Math.max(0, totalPages - 1));
  const pagedProducts = visible.slice(
    safePage * ITEMS_PER_PAGE,
    safePage * ITEMS_PER_PAGE + ITEMS_PER_PAGE
  );

  const fetchBackground = useCallback(async () => {
    await fetchProducts(true);
  }, [fetchProducts]);

  return (
    <div style={styles.container}>
      <DataPoller onPoll={fetchBackground} interval={30000} />
      
      {/* ── Filter Section ── */}
      <div style={styles.filterCard}>
        <div style={styles.filterGrid}>
          <div style={styles.filterItem}>
            <label style={styles.filterLabel}>Search</label>
            <div style={styles.searchWrapper}>
              <Search size={18} style={styles.searchIcon} />
              <input 
                type="text" 
                placeholder="Search products..." 
                value={search} 
                onChange={e => setSearch(e.target.value)}
                style={styles.searchInput} 
              />
            </div>
          </div>

          <div style={styles.filterItem}>
            <label style={styles.filterLabel}>Category</label>
            <select 
              value={catFilter} 
              onChange={e => setCatFilter(e.target.value)}
              style={styles.select}
            >
              <option value="">All Categories</option>
              {categories.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>

          <div style={styles.filterItem}>
            <label style={styles.filterLabel}>Availability</label>
            <select 
              value={availFilter} 
              onChange={e => setAvailFilter(e.target.value)}
              style={styles.select}
            >
              <option value="">All Statuses</option>
              <option value="true">Available</option>
              <option value="false">Unavailable</option>
            </select>
          </div>

          <div style={{ position: 'relative' }}>
            <button 
              ref={sortButtonRef}
              style={styles.filterBtn}
              onClick={() => setIsSortModalOpen(!isSortModalOpen)}
            >
              <Filter size={16} />
              Sort
            </button>

            {/* ── Sort Pop-over ── */}
            {isSortModalOpen && (
              <div 
                ref={sortPopoverRef}
                style={styles.popover}
              >
                <div style={styles.popoverHeader}>
                  <h3 style={styles.popoverTitle}>Sort Products</h3>
                </div>
                <div style={styles.popoverBody}>
                  <div style={styles.formGroup}>
                    <label style={styles.label}>Sort By</label>
                    <select 
                      style={styles.input} 
                      value={sortConfig.field} 
                      onChange={e => setSortConfig({...sortConfig, field: e.target.value as ProductSortConfig['field']})}
                    >
                      <option value="product_id">ID Number</option>
                      <option value="productname">Alphabetical (Name)</option>
                      <option value="price">Price</option>
                      <option value="created_at">Date Added</option>
                    </select>
                  </div>
                  <div style={styles.formGroup}>
                    <label style={styles.label}>Order</label>
                    <select 
                      style={styles.input} 
                      value={sortConfig.order} 
                      onChange={e => setSortConfig({...sortConfig, order: e.target.value as ProductSortConfig['order']})}
                    >
                      <option value="asc">Ascending {sortConfig.field === 'productname' ? '(A-Z)' : ''}</option>
                      <option value="desc">Descending {sortConfig.field === 'productname' ? '(Z-A)' : ''}</option>
                    </select>
                  </div>
                </div>
                <div style={styles.popoverFooter}>
                  <button 
                    style={styles.submitBtnSmall} 
                    onClick={() => setIsSortModalOpen(false)}
                  >
                    Apply
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ── Main Content Section ── */}
      <div style={styles.mainCard}>
        <div style={styles.cardHeader}>
          <div style={styles.headerTitleGroup}>
            <Package size={22} style={{ color: '#2563eb' }} />
            <h2 style={styles.cardTitle}>All Products ({visible.length})</h2>
          </div>
          <button style={styles.addBtn} onClick={openCreateModal}>
            <Plus size={18} />
            Add Product
          </button>
        </div>

        {error && <div style={styles.errorBanner}>{error}</div>}

        <div style={styles.tableWrapper}>
          <table style={styles.table}>
            <thead>
              <tr style={styles.tableHeaderRow}>
                <th style={styles.th}>
                  <div style={styles.thContent}>ID</div>
                </th>
                <th style={styles.th}>Image</th>
                <th style={styles.th}>Product Name</th>
                <th style={styles.th}>Description</th>
                <th style={styles.th}>Price</th>
                <th style={styles.th}>Discount</th>
                <th style={styles.th}>Category</th>
                <th style={styles.th}>Qty</th>
                <th style={styles.th}>Status</th>
                <th style={styles.th}>Action</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <Loading variant="table" colSpan={10} message="Loading products..." />
              ) : pagedProducts.length === 0 ? (
                <tr><td colSpan={10} style={styles.loadingCell}>No products found.</td></tr>
              ) : (
                pagedProducts.map(p => (
                  <tr 
                    key={p.product_id} 
                    style={{
                      ...styles.tableRow,
                      backgroundColor: hoveredProductId === p.product_id ? '#F8FAFC' : 'transparent',
                    }}
                    onClick={() => openEditModal(p)}
                    onMouseEnter={() => setHoveredProductId(p.product_id)}
                    onMouseLeave={() => setHoveredProductId(null)}
                  >
                    <td style={styles.tdId}>#{p.product_id}</td>
                    <td style={styles.td}>
                      <div style={styles.imgContainer}>
                        {p.image_url ? (
                          <img src={getImageUrl(p.image_url)} alt={p.productname} style={styles.tableImg} />
                        ) : (
                          <ImageIcon size={20} style={{ color: '#cbd5e1' }} />
                        )}
                      </div>
                    </td>
                    <td style={styles.tdName}>{p.productname}</td>
                    <td style={styles.tdDesc}>{p.description}</td>
                    <td style={styles.tdPrice}>
                      <div style={styles.priceStack}>
                        {hasDiscount(p) ? (
                          <>
                            <span style={styles.originalPrice}>{formatPrice(p.price)}</span>
                            <span style={styles.salePrice}>{formatPrice(getDiscountedPrice(p))}</span>
                          </>
                        ) : (
                          <span>{formatPrice(p.price)}</span>
                        )}
                      </div>
                    </td>
                    <td style={styles.td}>
                      <span style={hasDiscount(p) ? styles.discountBadge : styles.emptyBadge}>
                        {formatDiscountLabel(p)}
                      </span>
                    </td>
                    <td style={styles.td}>
                      <span style={styles.categoryBadge}>{p.category}</span>
                    </td>
                    <td style={{
                      ...styles.tdQty,
                      color: (p.quantity ?? 0) < 5 ? '#b91c1c' : (p.quantity ?? 0) <= 10 ? '#d97706' : '#475569',
                      fontWeight: (p.quantity ?? 0) <= 10 ? 700 : 600
                    }}>
                      {p.quantity ?? 0}
                    </td>
                    <td style={styles.td}>
                      <div style={{
                        ...styles.statusBadge,
                        backgroundColor: p.availability ? '#dcfce7' : '#fee2e2',
                        color: p.availability ? '#166534' : '#991b1b',
                      }}>
                        {p.availability ? <CheckCircle2 size={12} /> : <XCircle size={12} />}
                        {p.availability ? 'Available' : 'Unavailable'}
                      </div>
                    </td>
                    <td style={styles.td}>
                      <button style={styles.viewBtn} onClick={e => { e.stopPropagation(); openEditModal(p); }}>
                        edit
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* ── Pagination ── */}
        {totalPages > 1 && (
          <div style={styles.pagination}>
            <button 
              style={{
                ...styles.pageBtn,
                opacity: safePage === 0 ? 0.5 : 1,
                cursor: safePage === 0 ? 'not-allowed' : 'pointer'
              }}
              onClick={() => setCurrentPage(prev => Math.max(0, prev - 1))}
              disabled={safePage === 0}
            >
              Previous
            </button>
            
            <div style={styles.pageNumbers}>
              {Array.from({ length: totalPages }).map((_, i) => (
                <button
                  key={i}
                  style={{
                    ...styles.pageNum,
                    backgroundColor: i === safePage ? '#2563eb' : 'transparent',
                    color: i === safePage ? '#fff' : '#64748b',
                    borderColor: i === safePage ? '#2563eb' : '#e2e8f0',
                  }}
                  onClick={() => setCurrentPage(i)}
                >
                  {i + 1}
                </button>
              ))}
            </div>

            <button 
              style={{
                ...styles.pageBtn,
                opacity: safePage >= totalPages - 1 ? 0.5 : 1,
                cursor: safePage >= totalPages - 1 ? 'not-allowed' : 'pointer'
              }}
              onClick={() => setCurrentPage(prev => Math.min(totalPages - 1, prev + 1))}
              disabled={safePage >= totalPages - 1}
            >
              Next
            </button>
          </div>
        )}
      </div>

      {isModalOpen && (
        <div style={styles.modalOverlay} onClick={closeModal}>
          <div style={styles.modalContent} onClick={e => e.stopPropagation()}>
            <div style={styles.modalHeader}>
              <div>
                <h3 style={styles.modalTitle}>{modalMode === 'create' ? 'Add New Product' : 'Edit Product'}</h3>
                <p style={styles.modalSubtitle}>Fill in the details below.</p>
              </div>
              {/* <button style={styles.closeBtn} onClick={closeModal}><X size={20} /></button> */}
            </div>

            <div style={styles.modalBody}>
              <div style={styles.modalGrid}>
                {/* Product Name */}
                <div style={styles.formGroup}>
                  <label style={styles.label}>Product Name *</label>
                  <input 
                    type="text" 
                    style={styles.input} 
                    value={form.productname} 
                    onChange={e => setForm({...form, productname: e.target.value})} 
                  />
                </div>

                {/* Price */}
                <div style={styles.formGroup}>
                  <label style={styles.label}>Price *</label>
                  <input 
                    type="number" 
                    style={styles.input} 
                    value={form.price} 
                    onChange={e => setForm({...form, price: e.target.value})} 
                  />
                </div>

                {/* Discount Type */}
                <div style={styles.formGroup}>
                  <label style={styles.label}>Discount Type</label>
                  <select
                    style={styles.input}
                    value={form.discount_type}
                    onChange={e => setForm({
                      ...form,
                      discount_type: e.target.value as DiscountType,
                      discount_value: e.target.value === 'none' ? '' : form.discount_value,
                    })}
                  >
                    <option value="none">No Discount</option>
                    <option value="percentage">Percentage</option>
                    <option value="fixed">Fixed Amount</option>
                  </select>
                </div>

                {/* Discount Value */}
                <div style={styles.formGroup}>
                  <label style={styles.label}>Discount Value</label>
                  <input
                    type="number"
                    style={{
                      ...styles.input,
                      opacity: form.discount_type === 'none' ? 0.6 : 1,
                    }}
                    value={form.discount_value}
                    onChange={e => setForm({...form, discount_value: e.target.value})}
                    min={0}
                    max={form.discount_type === 'percentage' ? 100 : undefined}
                    disabled={form.discount_type === 'none'}
                    placeholder={form.discount_type === 'percentage' ? '10' : '100'}
                  />
                </div>

                {/* Category */}
                <div style={styles.formGroup}>
                  <label style={styles.label}>Category *</label>
                  <select
                    style={styles.input}
                    value={isCustomCategory ? '__new__' : form.category}
                    onChange={e => {
                      const val = e.target.value;
                      if (val === '__new__') {
                        setIsCustomCategory(true);
                        setCustomCategory('');
                        setForm({ ...form, category: '' });
                      } else {
                        setIsCustomCategory(false);
                        setCustomCategory('');
                        setForm({ ...form, category: val });
                      }
                    }}
                  >
                    <option value="">Select Category</option>
                    {categories.map(c => <option key={c} value={c}>{c}</option>)}
                    <option value="__new__">Others...</option>
                  </select>

                  {isCustomCategory && (
                    <input
                      type="text"
                      style={{ ...styles.input, marginTop: 8 }}
                      placeholder="Enter new category"
                      value={customCategory}
                      onChange={e => {
                        setCustomCategory(e.target.value);
                        setForm({ ...form, category: e.target.value });
                      }}
                    />
                  )}
                </div>

                {/* Quantity */}
                <div style={styles.formGroup}>
                  <label style={styles.label}>Quantity *</label>
                  <input
                    type="number"
                    style={styles.input}
                    value={String(form.quantity)}
                    onChange={e => setForm({...form, quantity: parseInt(e.target.value) || 0})}
                    min={0}
                  />
                </div>

                {/* Availability */}
                <div style={styles.formGroup}>
                  <label style={styles.label}>Availability</label>
                  <select
                    style={styles.input}
                    value={form.availability ? 'true' : 'false'}
                    onChange={e => setForm({...form, availability: e.target.value === 'true'})}
                  >
                    <option value="true">Available</option>
                    <option value="false">Unavailable</option>
                  </select>
                </div>
              </div>

              {/* Description */}
              <div style={styles.formGroup}>
                <label style={styles.label}>Description *</label>
                <textarea 
                  style={styles.textarea} 
                  value={form.description} 
                  onChange={e => setForm({...form, description: e.target.value})}
                />
              </div>

              {/* Image Upload Area */}
              <div style={styles.formGroup}>
                <label style={styles.label}>Product Image</label>
                <ImageCropDropzone
                  ref={cropRef}
                  label="Select image or drop here"
                  hint="Drag, crop, then save"
                  initialPreviewUrl={previewUrl}
                  onChange={({ file, previewUrl: nextPreviewUrl }) => {
                    setSelectedFile(file);
                    setPreviewUrl(nextPreviewUrl);
                  }}
                />
              </div>
            </div>

            <div style={styles.modalFooter}>
              <button style={styles.cancelBtn} onClick={closeModal}>Cancel</button>
              <button style={styles.submitBtn} onClick={handleSubmit}>
                {modalMode === 'create' ? 'Create Product' : 'Save Changes'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

/* ─────────────────────────────────────────────
   Styles
───────────────────────────────────────────── */
const styles: Record<string, React.CSSProperties> = {
  container: {
    padding: '24px',
    backgroundColor: '#f8fafc',
    minHeight: '100vh',
    fontFamily: "'Inter', system-ui, -apple-system, sans-serif",
  },
  
  // Filters
  filterCard: {
    backgroundColor: '#fff',
    borderRadius: '16px',
    padding: '24px',
    marginBottom: '24px',
    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.03)',
  },
  filterGrid: {
    display: 'flex',
    gap: '20px',
    alignItems: 'flex-end',
    flexWrap: 'wrap',
  },
  filterItem: {
    flex: '1',
    minWidth: '200px',
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  filterLabel: {
    fontSize: '13px',
    fontWeight: 600,
    color: '#475569',
  },
  searchWrapper: {
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
  },
  searchIcon: {
    position: 'absolute',
    left: '12px',
    color: '#94a3b8',
  },
  searchInput: {
    width: '100%',
    padding: '10px 12px 10px 40px',
    borderRadius: '10px',
    border: '1.5px solid #e2e8f0',
    fontSize: '14px',
    outline: 'none',
    transition: 'border-color 0.2s',
  },
  select: {
    padding: '10px 12px',
    borderRadius: '10px',
    border: '1.5px solid #e2e8f0',
    fontSize: '14px',
    outline: 'none',
    backgroundColor: '#fff',
  },
  filterBtn: {
    padding: '10px 24px',
    backgroundColor: '#2563eb',
    color: '#fff',
    border: 'none',
    borderRadius: '10px',
    fontSize: '14px',
    fontWeight: 600,
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    boxShadow: '0 4px 10px rgba(37, 99, 235, 0.2)',
  },

  // Main Card
  mainCard: {
    backgroundColor: '#fff',
    borderRadius: '16px',
    padding: '24px',
    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.03)',
  },
  cardHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '24px',
  },
  headerTitleGroup: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  },
  cardTitle: {
    fontSize: '18px',
    fontWeight: 700,
    color: '#1e293b',
    margin: 0,
  },
  addBtn: {
    padding: '10px 20px',
    backgroundColor: '#2563eb',
    color: '#fff',
    border: 'none',
    borderRadius: '10px',
    fontSize: '14px',
    fontWeight: 600,
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    boxShadow: '0 4px 10px rgba(37, 99, 235, 0.2)',
  },
  errorBanner: {
    padding: '12px 16px',
    backgroundColor: '#fef2f2',
    color: '#b91c1c',
    borderRadius: '8px',
    marginBottom: '16px',
    fontSize: '14px',
    border: '1px solid #fecaca',
  },

  // Table
  tableWrapper: {
    overflowX: 'auto',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
  },
  tableHeaderRow: {
    borderBottom: '1px solid #f1f5f9',
  },
  th: {
    textAlign: 'left',
    padding: '16px',
    fontSize: '13px',
    fontWeight: 600,
    color: '#64748b',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
  },
  thContent: {
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
  },
  tableRow: {
    borderBottom: '1px solid #f1f5f9',
    transition: 'background-color 0.2s',
  },
  td: {
    padding: '16px',
    fontSize: '14px',
    color: '#475569',
  },
  tdId: {
    padding: '16px',
    fontSize: '13px',
    fontWeight: 700,
    color: '#94a3b8',
  },
  tdName: {
    padding: '16px',
    fontSize: '14px',
    fontWeight: 600,
    color: '#1e293b',
  },
  tdDesc: {
    padding: '16px',
    fontSize: '14px',
    color: '#64748b',
    maxWidth: '250px',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  },
  tdPrice: {
    padding: '16px',
    fontSize: '14px',
    fontWeight: 700,
    color: '#1e293b',
  },
  priceStack: {
    display: 'flex',
    flexDirection: 'column',
    gap: '2px',
  },
  originalPrice: {
    color: '#94a3b8',
    textDecoration: 'line-through',
    fontSize: '12px',
    fontWeight: 600,
  },
  salePrice: {
    color: '#dc2626',
    fontWeight: 800,
  },
  tdQty: {
    padding: '16px',
    fontSize: '14px',
    fontWeight: 600,
    color: '#475569',
  },
  imgContainer: {
    width: '40px',
    height: '40px',
    borderRadius: '8px',
    backgroundColor: '#f1f5f9',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  tableImg: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
  },
  categoryBadge: {
    padding: '4px 10px',
    backgroundColor: '#f1f5f9',
    color: '#475569',
    borderRadius: '20px',
    fontSize: '12px',
    fontWeight: 600,
  },
  discountBadge: {
    padding: '4px 10px',
    backgroundColor: '#fef2f2',
    color: '#b91c1c',
    borderRadius: '20px',
    fontSize: '12px',
    fontWeight: 700,
    whiteSpace: 'nowrap',
  },
  emptyBadge: {
    padding: '4px 10px',
    backgroundColor: '#f8fafc',
    color: '#94a3b8',
    borderRadius: '20px',
    fontSize: '12px',
    fontWeight: 600,
    whiteSpace: 'nowrap',
  },
  statusBadge: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
    padding: '4px 12px',
    borderRadius: '20px',
    fontSize: '12px',
    fontWeight: 700,
  },
  viewBtn: {
    padding: '6px 14px',
    backgroundColor: '#eff6ff',
    color: '#2563eb',
    border: 'none',
    borderRadius: '6px',
    fontSize: '12px',
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'all 0.2s',
  },
  actionBtn: {
    background: 'none',
    border: 'none',
    color: '#94a3b8',
    cursor: 'pointer',
    padding: '4px',
  },
  loadingCell: {
    padding: '40px',
    textAlign: 'center',
    color: '#94a3b8',
    fontSize: '14px',
  },

  // Pagination
  pagination: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: '20px',
    marginTop: '20px',
    borderTop: '1px solid #f1f5f9',
  },
  pageNumbers: {
    display: 'flex',
    gap: '8px',
    alignItems: 'center',
  },
  pageBtn: {
    padding: '8px 16px',
    backgroundColor: '#fff',
    border: '1.5px solid #e2e8f0',
    borderRadius: '8px',
    fontSize: '13px',
    fontWeight: 600,
    color: '#475569',
    cursor: 'pointer',
    transition: 'all 0.2s',
  },
  pageNum: {
    width: '32px',
    height: '32px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: '8px',
    fontSize: '13px',
    fontWeight: 600,
    border: '1.5px solid #e2e8f0',
    cursor: 'pointer',
    transition: 'all 0.2s',
  },

  // Popover
  popover: {
    position: 'absolute',
    top: 'calc(100% + 8px)',
    right: 0,
    width: '280px',
    backgroundColor: '#fff',
    borderRadius: '12px',
    boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)',
    border: '1px solid #e2e8f0',
    zIndex: 50,
    padding: '16px',
    animation: 'fadeIn 0.2s ease-out',
  },
  popoverHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '12px',
    paddingBottom: '8px',
    borderBottom: '1px solid #f1f5f9',
  },
  popoverTitle: {
    fontSize: '14px',
    fontWeight: 700,
    color: '#1e293b',
    margin: 0,
  },
  popoverBody: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  popoverFooter: {
    marginTop: '16px',
    display: 'flex',
    justifyContent: 'flex-end',
  },
  submitBtnSmall: {
    padding: '8px 16px',
    backgroundColor: '#2563eb',
    color: '#fff',
    border: 'none',
    borderRadius: '8px',
    fontSize: '12px',
    fontWeight: 600,
    cursor: 'pointer',
  },

  // Modal
  modalOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(15, 23, 42, 0.4)',
    backdropFilter: 'blur(4px)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
    padding: '20px',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: '20px',
    width: '100%',
    maxWidth: '550px',
    maxHeight: '90vh',
    overflowY: 'auto',
    boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
  },
  modalHeader: {
    padding: '24px',
    borderBottom: '1px solid #f1f5f9',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  modalTitle: {
    margin: 0,
    fontSize: '18px',
    fontWeight: 700,
    color: '#1e293b',
  },
  modalSubtitle: {
    margin: '4px 0 0',
    fontSize: '13px',
    color: '#94a3b8',
  },
  closeBtn: {
    background: 'none',
    border: 'none',
    color: '#94a3b8',
    cursor: 'pointer',
  },
  modalBody: {
    padding: '24px',
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
  },
  modalGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '20px',
  },
  formGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  label: {
    fontSize: '12px',
    fontWeight: 700,
    color: '#64748b',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
  },
  input: {
    padding: '10px 12px',
    borderRadius: '10px',
    border: '1.5px solid #e2e8f0',
    fontSize: '14px',
    outline: 'none',
    backgroundColor: '#f8fafc',
    transition: 'border-color 0.2s',
  },
  textarea: {
    padding: '12px',
    borderRadius: '10px',
    border: '1.5px solid #e2e8f0',
    fontSize: '14px',
    outline: 'none',
    backgroundColor: '#f8fafc',
    minHeight: '100px',
    resize: 'vertical',
  },
  summaryBox: {
    padding: '10px 12px',
    borderRadius: '10px',
    backgroundColor: '#f8fafc',
    border: '1.5px solid #e2e8f0',
    color: '#475569',
    fontSize: '13px',
    fontWeight: 700,
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
  },
  checkboxList: {
    border: '1.5px solid #e2e8f0',
    borderRadius: '10px',
    backgroundColor: '#f8fafc',
    maxHeight: '240px',
    overflowY: 'auto',
    padding: '8px',
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
  },
  checkboxRow: {
    display: 'grid',
    gridTemplateColumns: '24px 1fr auto',
    alignItems: 'center',
    gap: '10px',
    padding: '8px',
    borderRadius: '8px',
    backgroundColor: '#fff',
    color: '#334155',
    fontSize: '13px',
    fontWeight: 600,
  },
  checkboxText: {
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  checkboxPrice: {
    color: '#64748b',
    fontSize: '12px',
    fontWeight: 700,
  },
  
  // Drag & Drop
  dropZone: {
    border: '2px dashed #e2e8f0',
    borderRadius: '12px',
    padding: '24px',
    textAlign: 'center',
    cursor: 'pointer',
    transition: 'all 0.2s',
    minHeight: '160px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dropZoneContent: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '10px',
  },
  uploadIconCircle: {
    width: '40px',
    height: '40px',
    borderRadius: '50%',
    backgroundColor: '#eff6ff',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: '4px',
  },
  uploadText: {
    fontSize: '14px',
    color: '#64748b',
    margin: 0,
  },
  uploadSubtext: {
    fontSize: '12px',
    color: '#94a3b8',
    margin: 0,
  },
  previewWrapper: {
    position: 'relative',
    width: '100%',
    maxHeight: '200px',
    borderRadius: '8px',
    overflow: 'hidden',
  },
  previewImg: {
    width: '100%',
    height: '100%',
    objectFit: 'contain',
  },
  previewOverlay: {
    position: 'absolute',
    inset: 0,
    backgroundColor: 'rgba(0,0,0,0.4)',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    color: '#fff',
    fontSize: '13px',
    fontWeight: 600,
    gap: '8px',
    opacity: 0,
    transition: 'opacity 0.2s',
  },
  // Note: opacity: 1 on hover would be handled by a state or CSS class if using actual CSS

  modalFooter: {
    padding: '24px',
    borderTop: '1px solid #f1f5f9',
    display: 'flex',
    justifyContent: 'flex-end',
    gap: '12px',
    backgroundColor: '#f8fafc',
    borderBottomLeftRadius: '20px',
    borderBottomRightRadius: '20px',
  },
  cancelBtn: {
    padding: '10px 24px',
    backgroundColor: '#fff',
    color: '#475569',
    border: '1.5px solid #e2e8f0',
    borderRadius: '10px',
    fontSize: '14px',
    fontWeight: 600,
    cursor: 'pointer',
  },
  submitBtn: {
    padding: '10px 24px',
    backgroundColor: '#2563eb',
    color: '#fff',
    border: 'none',
    borderRadius: '10px',
    fontSize: '14px',
    fontWeight: 700,
    cursor: 'pointer',
    boxShadow: '0 4px 10px rgba(37, 99, 235, 0.2)',
  },
};

export default ViewProducts;

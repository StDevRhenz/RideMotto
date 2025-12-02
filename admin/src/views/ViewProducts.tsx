import React, { useState, useEffect } from 'react';
import { getAllProduct, updateProduct, createProduct } from '../services/productService';

// Local copy of server interface (for typing only)
interface IProduct {
  product_id: number;
  productname: string;
  description: string;
  price: number | string;
  availability: boolean;
  category: string;
  image_url?: string;
  created_at?: string | Date;
  updated_at?: string | Date;
}

interface ISelectProductResponse {
  message: string;
  products?: IProduct[];
  error?: string;
}

const ViewProducts: React.FC = () => {
  const [products, setProducts] = useState<IProduct[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editForm, setEditForm] = useState<Partial<IProduct>>({});
  const [showModal, setShowModal] = useState(false);
  const [newProduct, setNewProduct] = useState({
    productname: '',
    description: '',
    price: '',
    category: '',
    availability: true,
    image_url: ''
  });

  const fetchProducts = async () => {
    setLoading(true);
    setError(null);
    try {
      const res: ISelectProductResponse = await getAllProduct();
      setProducts(res.products ?? []);
    } catch (err: any) {
      setError(err.message || 'Error fetching products');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const formatDate = (d?: string | Date) => {
    if (!d) return '';
    try {
      const dateObj = typeof d === 'string' ? new Date(d) : d;
      if (isNaN(dateObj.getTime())) return '';
      return dateObj.toLocaleString();
    } catch {
      return '';
    }
  };

  const formatPrice = (price: IProduct['price']) => {
    if (price === null || price === undefined || price === '') return '';
    const num = typeof price === 'number' ? price : parseFloat(price);
    return isNaN(num) ? '' : num.toFixed(2);
  };

  const handleAvailabilityChange = async (productId: number, newAvailability: boolean) => {
    try {
      await updateProduct({
        user_id: 1,
        product_id: productId,
        availability: newAvailability,
      });
      fetchProducts();
    } catch (err: any) {
      console.error('Failed to update availability:', err);
      alert('Failed to update availability: ' + err.message);
    }
  };

  const startEdit = (product: IProduct) => {
    setEditingId(product.product_id);
    setEditForm({
      productname: product.productname,
      description: product.description,
      price: product.price,
      category: product.category,
    });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditForm({});
  };

  const saveEdit = async (productId: number) => {
    try {
      await updateProduct({
        user_id: 1,
        product_id: productId,
        ...editForm,
      });
      setEditingId(null);
      setEditForm({});
      fetchProducts();
    } catch (err: any) {
      console.error('Failed to update product:', err);
      alert('Failed to update product: ' + err.message);
    }
  };

  const handleCreateProduct = async () => {
    if (!newProduct.productname || !newProduct.description || !newProduct.price || !newProduct.category) {
      alert('Please fill in all required fields');
      return;
    }

    try {
      await createProduct({
        ...newProduct,
        price: parseFloat(newProduct.price),
        image_url: newProduct.image_url || undefined
      });
      setShowModal(false);
      setNewProduct({
        productname: '',
        description: '',
        price: '',
        category: '',
        availability: true,
        image_url: ''
      });
      fetchProducts();
    } catch (err: any) {
      console.error('Failed to create product:', err);
      alert('Failed to create product: ' + err.message);
    }
  };

  const getImageUrl = (url?: string) => {
    if (!url) return '';
    // If already full URL, return as is
    if (url.startsWith('http://') || url.startsWith('https://')) return url;
    // If relative path like /uploads/..., prepend base server URL
    const uploadsUrl = import.meta.env.VITE_UPLOADS_URL || 'http://localhost:5000';
    return `${uploadsUrl}${url.startsWith('/') ? url : '/' + url}`;
  };

  return (
    <div style={{ padding: '1rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <h1 style={{ margin: 0 }}>Products</h1>
        {/* <button
          type="button"
          onClick={() => setShowModal(true)}
          style={{
            padding: '0.6rem 1.2rem',
            backgroundColor: '#4CAF50',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
            fontSize: '0.95rem',
            fontWeight: '500'
          }}
        >
          Add Product
        </button> */}
      </div>
      {error && <p style={{ color: 'red' }}>{error}</p>}
      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '.9rem' }}>
          <thead>
            <tr>
              <th style={th}>ID</th>
              <th style={th}>Name</th>
              <th style={th}>Description</th>
              <th style={th}>Price</th>
              <th style={th}>Avail</th>
              <th style={th}>Category</th>
              <th style={th}>Image</th>
              <th style={th}>Created</th>
              <th style={th}>Updated</th>
              <th style={th}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {products.length === 0 && !loading && (
              <tr>
                <td style={td} colSpan={10}>No products found</td>
              </tr>
            )}
            {products.map(p => {
              const isEditing = editingId === p.product_id;
              return (
              <tr key={p.product_id}>
                <td style={td}>{p.product_id}</td>
                <td style={td}>
                  {isEditing ? (
                    <input 
                      type="text" 
                      value={editForm.productname ?? ''} 
                      onChange={(e) => setEditForm({...editForm, productname: e.target.value})}
                      style={inputStyle}
                    />
                  ) : p.productname}
                </td>
                <td style={td}>
                  {isEditing ? (
                    <textarea 
                      value={editForm.description ?? ''} 
                      onChange={(e) => setEditForm({...editForm, description: e.target.value})}
                      style={{...inputStyle, minHeight: '60px'}}
                    />
                  ) : p.description}
                </td>
                <td style={td}>
                  {isEditing ? (
                    <input 
                      type="number" 
                      step="0.01"
                      value={editForm.price ?? ''} 
                      onChange={(e) => setEditForm({...editForm, price: e.target.value})}
                      style={{...inputStyle, width: '80px'}}
                    />
                  ) : formatPrice(p.price)}
                </td>
                <td style={td}>
                  <select 
                    value={p.availability ? 'true' : 'false'} 
                    onChange={(e) => handleAvailabilityChange(p.product_id, e.target.value === 'true')}
                    style={{ padding: '.25rem', border: '1px solid #ccc', borderRadius: 4 }}
                    disabled={isEditing}
                  >
                    <option value="true">Yes</option>
                    <option value="false">No</option>
                  </select>
                </td>
                <td style={td}>
                  {isEditing ? (
                    <input 
                      type="text" 
                      value={editForm.category ?? ''} 
                      onChange={(e) => setEditForm({...editForm, category: e.target.value})}
                      style={inputStyle}
                    />
                  ) : p.category}
                </td>
                <td style={td}>
                  {p.image_url ? (
                    <img 
                      src={getImageUrl(p.image_url)} 
                      alt={p.productname} 
                      style={{ width: 40, height: 40, objectFit: 'cover', borderRadius: 4 }}
                      onError={(e) => {
                        console.error('Image failed to load:', getImageUrl(p.image_url));
                        e.currentTarget.style.display = 'none';
                      }}
                      onLoad={() => console.log('Image loaded:', getImageUrl(p.image_url))}
                    />
                  ) : '-'}</td>
                <td style={td}>{formatDate(p.created_at)}</td>
                <td style={td}>{formatDate(p.updated_at)}</td>
                <td style={td}>
                  {isEditing ? (
                    <>
                      <button onClick={() => saveEdit(p.product_id)} style={{...btnStyle, background: '#4CAF50', marginRight: '.25rem'}}>Save</button>
                      <button onClick={cancelEdit} style={{...btnStyle, background: '#f44336'}}>Cancel</button>
                    </>
                  ) : (
                    <button onClick={() => startEdit(p)} style={{...btnStyle, background: '#2196F3'}}>Edit</button>
                  )}
                </td>
              </tr>
            )})}
          </tbody>
        </table>
      </div>

      {/* Add Product Modal */}
      {showModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.5)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 1000
        }}>
          <div style={{
            backgroundColor: 'white',
            padding: '2rem',
            borderRadius: '8px',
            width: '500px',
            maxHeight: '90vh',
            overflowY: 'auto'
          }}>
            <h3 style={{ marginTop: 0 }}>Add New Product</h3>
            
            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
                Product Name *
              </label>
              <input
                type="text"
                value={newProduct.productname}
                onChange={(e) => setNewProduct({ ...newProduct, productname: e.target.value })}
                style={{
                  width: '100%',
                  padding: '0.5rem',
                  border: '1px solid #ccc',
                  borderRadius: '4px',
                  fontSize: '0.95rem'
                }}
              />
            </div>

            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
                Description *
              </label>
              <textarea
                value={newProduct.description}
                onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })}
                style={{
                  width: '100%',
                  padding: '0.5rem',
                  border: '1px solid #ccc',
                  borderRadius: '4px',
                  fontSize: '0.95rem',
                  minHeight: '80px',
                  resize: 'vertical'
                }}
              />
            </div>

            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
                Price *
              </label>
              <input
                type="number"
                step="0.01"
                value={newProduct.price}
                onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })}
                style={{
                  width: '100%',
                  padding: '0.5rem',
                  border: '1px solid #ccc',
                  borderRadius: '4px',
                  fontSize: '0.95rem'
                }}
              />
            </div>

            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
                Category *
              </label>
              <input
                type="text"
                value={newProduct.category}
                onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })}
                style={{
                  width: '100%',
                  padding: '0.5rem',
                  border: '1px solid #ccc',
                  borderRadius: '4px',
                  fontSize: '0.95rem'
                }}
              />
            </div>

            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
                Image URL (Optional)
              </label>
              <input
                type="text"
                placeholder="Enter image URL or path"
                value={newProduct.image_url}
                onChange={(e) => setNewProduct({ ...newProduct, image_url: e.target.value })}
                style={{
                  width: '100%',
                  padding: '0.5rem',
                  border: '1px solid #ccc',
                  borderRadius: '4px',
                  fontSize: '0.95rem'
                }}
              />
            </div>

            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
                Availability
              </label>
              <select
                value={newProduct.availability ? 'true' : 'false'}
                onChange={(e) => setNewProduct({ ...newProduct, availability: e.target.value === 'true' })}
                style={{
                  width: '100%',
                  padding: '0.5rem',
                  border: '1px solid #ccc',
                  borderRadius: '4px',
                  fontSize: '0.95rem'
                }}
              >
                <option value="true">Yes</option>
                <option value="false">No</option>
              </select>
            </div>

            <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
              <button
                onClick={() => {
                  setShowModal(false);
                  setNewProduct({
                    productname: '',
                    description: '',
                    price: '',
                    category: '',
                    availability: true,
                    image_url: ''
                  });
                }}
                style={{
                  padding: '0.6rem 1.2rem',
                  backgroundColor: '#ccc',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  fontSize: '0.95rem'
                }}
              >
                Cancel
              </button>
              <button
                onClick={handleCreateProduct}
                style={{
                  padding: '0.6rem 1.2rem',
                  backgroundColor: '#4CAF50',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  fontSize: '0.95rem',
                  fontWeight: '500'
                }}
              >
                Create Product
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Simple inline styles reused
const th: React.CSSProperties = {
  border: '1px solid #ddd',
  padding: '.5rem',
  background: '#f5f5f5',
  textAlign: 'left',
  whiteSpace: 'nowrap'
};

const td: React.CSSProperties = {
  border: '1px solid #ddd',
  padding: '.5rem',
  verticalAlign: 'top'
};

const inputStyle: React.CSSProperties = {
  width: '100%',
  padding: '.25rem',
  border: '1px solid #ccc',
  borderRadius: 4,
  fontSize: '.9rem'
};

const btnStyle: React.CSSProperties = {
  padding: '.25rem .5rem',
  border: 'none',
  borderRadius: 4,
  color: 'white',
  cursor: 'pointer',
  fontSize: '.85rem'
};

export default ViewProducts;
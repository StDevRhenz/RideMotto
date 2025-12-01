import React, { useState, useEffect } from 'react';
import { getAllServices, updateService, createService } from '../services/service.Service';

// Local copy of Service & response interfaces
interface Service {
  service_id?: number;
  name: string;
  description?: string;
  price?: number | string;
  availability?: boolean;
  image_url?: string;
  created_at?: string;
}

interface ISelectServiceResponse {
  message: string;
  services?: Service[];
  mechanics?: any[];
  error?: string;
}

const ViewServices: React.FC = () => {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editForm, setEditForm] = useState<Partial<Service>>({});
  const [showModal, setShowModal] = useState(false);
  const [newService, setNewService] = useState({
    name: '',
    description: '',
    price: '',
    availability: true,
    image_url: ''
  });

  const fetchServices = async () => {
    setLoading(true);
    setError(null);
    try {
      const res: ISelectServiceResponse = await getAllServices();
      setServices(res.services ?? []);
    } catch (err: any) {
      setError(err.message || 'Error fetching services');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchServices();
  }, []);

  const formatPrice = (price: Service['price']) => {
    if (price === null || price === undefined || price === '') return '';
    const num = typeof price === 'number' ? price : parseFloat(price);
    return isNaN(num) ? '' : num.toFixed(2);
  };

  const getImageUrl = (url?: string) => {
    if (!url) return '';
    if (url.startsWith('http://') || url.startsWith('https://')) return url;
    const uploadsUrl = import.meta.env.VITE_UPLOADS_URL || 'http://localhost:5000';
    return `${uploadsUrl}${url.startsWith('/') ? url : '/' + url}`;
  };

  const handleAvailabilityChange = async (serviceId: number, newAvailability: boolean) => {
    try {
      await updateService({
        service_id: serviceId,
        availability: newAvailability,
      });
      fetchServices();
    } catch (err: any) {
      console.error('Failed to update availability:', err);
      alert('Failed to update availability: ' + err.message);
    }
  };

  const startEdit = (service: Service) => {
    setEditingId(service.service_id!);
    setEditForm({
      name: service.name,
      description: service.description,
      price: service.price,
    });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditForm({});
  };

  const saveEdit = async (serviceId: number) => {
    try {
      await updateService({
        service_id: serviceId,
        ...editForm,
      });
      setEditingId(null);
      setEditForm({});
      fetchServices();
    } catch (err: any) {
      console.error('Failed to update service:', err);
      alert('Failed to update service: ' + err.message);
    }
  };

  const handleCreateService = async () => {
    if (!newService.name || !newService.description || !newService.price) {
      alert('Please fill in all required fields');
      return;
    }

    try {
      await createService({
        ...newService,
        price: parseFloat(newService.price),
        image_url: newService.image_url || undefined
      });
      setShowModal(false);
      setNewService({
        name: '',
        description: '',
        price: '',
        availability: true,
        image_url: ''
      });
      fetchServices();
    } catch (err: any) {
      console.error('Failed to create service:', err);
      alert('Failed to create service: ' + err.message);
    }
  };

  return (
    <div style={{ padding: '1rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <h1 style={{ margin: 0 }}>Services</h1>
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
          Add Service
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
              <th style={th}>Image</th>
              <th style={th}>Created</th>
              <th style={th}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {services.length === 0 && !loading && (
              <tr>
                <td style={td} colSpan={8}>No services found</td>
              </tr>
            )}
            {services.map(s => {
              const isEditing = editingId === s.service_id;
              return (
              <tr key={s.service_id ?? s.name}>
                <td style={td}>{s.service_id ?? '-'}</td>
                <td style={td}>
                  {isEditing ? (
                    <input 
                      type="text" 
                      value={editForm.name ?? ''} 
                      onChange={(e) => setEditForm({...editForm, name: e.target.value})}
                      style={inputStyle}
                    />
                  ) : s.name}
                </td>
                <td style={td}>
                  {isEditing ? (
                    <textarea 
                      value={editForm.description ?? ''} 
                      onChange={(e) => setEditForm({...editForm, description: e.target.value})}
                      style={{...inputStyle, minHeight: '60px'}}
                    />
                  ) : s.description}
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
                  ) : formatPrice(s.price)}
                </td>
                <td style={td}>
                  <select 
                    value={s.availability ? 'true' : 'false'} 
                    onChange={(e) => handleAvailabilityChange(s.service_id!, e.target.value === 'true')}
                    style={{ padding: '.25rem', border: '1px solid #ccc', borderRadius: 4 }}
                    disabled={isEditing}
                  >
                    <option value="true">Yes</option>
                    <option value="false">No</option>
                  </select>
                </td>
                <td style={td}>{s.image_url ? <img src={getImageUrl(s.image_url)} alt={s.name} style={{ width: 40, height: 40, objectFit: 'cover', borderRadius: 4 }} /> : '-'}</td>
                <td style={td}>{s.created_at ? new Date(s.created_at).toLocaleString() : ''}</td>
                <td style={td}>
                  {isEditing ? (
                    <>
                      <button onClick={() => saveEdit(s.service_id!)} style={{...btnStyle, background: '#4CAF50', marginRight: '.25rem'}}>Save</button>
                      <button onClick={cancelEdit} style={{...btnStyle, background: '#f44336'}}>Cancel</button>
                    </>
                  ) : (
                    <button onClick={() => startEdit(s)} style={{...btnStyle, background: '#2196F3'}}>Edit</button>
                  )}
                </td>
              </tr>
            )})}
          </tbody>
        </table>
      </div>

      {/* Add Service Modal */}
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
            <h3 style={{ marginTop: 0 }}>Add New Service</h3>
            
            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
                Service Name *
              </label>
              <input
                type="text"
                value={newService.name}
                onChange={(e) => setNewService({ ...newService, name: e.target.value })}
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
                value={newService.description}
                onChange={(e) => setNewService({ ...newService, description: e.target.value })}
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
                value={newService.price}
                onChange={(e) => setNewService({ ...newService, price: e.target.value })}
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
                value={newService.image_url}
                onChange={(e) => setNewService({ ...newService, image_url: e.target.value })}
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
                value={newService.availability ? 'true' : 'false'}
                onChange={(e) => setNewService({ ...newService, availability: e.target.value === 'true' })}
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
                  setNewService({
                    name: '',
                    description: '',
                    price: '',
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
                onClick={handleCreateService}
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
                Create Service
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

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

export default ViewServices;
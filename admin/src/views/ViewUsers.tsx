import React, { useEffect, useState } from 'react';
import { getAllUserAcc, updateUserRole, createUser, updateUserSpecialty, updateUserGeneral } from '../services/userService';
import type { User } from '@/types/user.types';

const ViewUsers: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({ firstname: '', lastname: '', email: '', password: '', role: 'customer', phone: '', address: '' });
  const [manageModalOpen, setManageModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [editForm, setEditForm] = useState<{
    firstname?: string; lastname?: string; email?: string;
    phone?: string; address?: string; specialty?: string;
    availability?: 'available' | 'busy' | 'offline';
  }>({});
  const [savingUser, setSavingUser] = useState(false);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const response = await getAllUserAcc();
        const data = Array.isArray(response?.data) ? response.data : [];
        setUsers(data);
      } catch (err: unknown) {
        console.error('Error fetching users:', err);
        setError('Failed to load users.');
      }
    };
    fetchUsers();
  }, []);

  // ─── Helpers
  const formatDate = (dateStr?: string) =>
    dateStr ? new Date(dateStr).toLocaleDateString('en-PH', { year: 'numeric', month: 'short', day: 'numeric' }) : '—';

  const getImageUrl = (url?: string) => {
    if (!url) return '';
    if (url.startsWith('http://') || url.startsWith('https://')) return url;
    const base = import.meta.env.VITE_UPLOADS_URL || 'http://localhost:5000';
    return `${base}${url.startsWith('/') ? url : '/' + url}`;
  };

  const UserAvatar = ({ user }: { user: User }) => {
    const src      = getImageUrl(user.image_url);
    const initials = `${user.firstname?.[0] ?? ''}${user.lastname?.[0] ?? ''}`.toUpperCase();
    return src ? (
      <img src={src} alt={`${user.firstname} ${user.lastname}`}
        style={{ width: 34, height: 34, borderRadius: '50%', objectFit: 'cover', border: '1px solid #ddd', verticalAlign: 'middle' }} />
    ) : (
      <span style={{
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
        width: 34, height: 34, borderRadius: '50%', background: '#673AB7',
        color: '#fff', fontSize: '0.72rem', fontWeight: 700, verticalAlign: 'middle',
      }}>
        {initials || '?'}
      </span>
    );
  };

  const availabilityBadge = (status?: string) => {
    const color = status === 'available' ? '#16a34a' : status === 'busy' ? '#d97706' : '#6b7280';
    return (
      <span style={{ backgroundColor: color, color: '#fff', padding: '2px 8px', borderRadius: '12px', fontSize: '0.72rem', fontWeight: 600, textTransform: 'capitalize' }}>
        {status ?? 'offline'}
      </span>
    );
  };

  const roleDropdown = (user: User, options: string[], key: string) => (
    <select value={user.role} className="status-dropdown" key={`role-${key}`}
      onChange={async (e) => {
        const newRole = e.target.value;
        setUsers(prev => prev.map(u => u.user_id === user.user_id ? { ...u, role: newRole } : u));
        try { await updateUserRole(user.user_id, newRole); }
        catch (err: unknown) { console.error(`Failed to update role:`, err); }
      }}
    >
      {options.map(opt => <option key={opt} value={opt}>{opt}</option>)}
    </select>
  );

  const manageBtn = (user: User) => (
    <button onClick={() => openManage(user)} style={{ padding: '4px 10px', fontSize: '0.72rem', background: '#673AB7', color: '#fff', border: 'none', borderRadius: '3px', cursor: 'pointer' }}>
      Manage
    </button>
  );

  const handleCreate = async () => {
    if (!formData.firstname || !formData.lastname || !formData.email || !formData.password) { alert('Please fill in all required fields'); return; }
    try {
      await createUser(formData);
      setShowModal(false);
      setFormData({ firstname: '', lastname: '', email: '', password: '', role: 'customer', phone: '', address: '' });
      const response = await getAllUserAcc();
      setUsers(Array.isArray(response?.data) ? response.data : []);
    } catch (err: unknown) { console.error(' Failed to create user:', err); alert('Failed to create user'); }
  };

  const openManage = (user: User) => {
    setSelectedUser(user);
    setEditForm({ firstname: user.firstname, lastname: user.lastname, email: user.email, phone: user.phone || '', address: user.address || '', specialty: user.specialty || '', availability: user.availability ?? 'offline' });
    setManageModalOpen(true);
  };

  const saveManagedUser = async () => {
    if (!selectedUser) return;
    try {
      setSavingUser(true);
      await updateUserGeneral({ user_id: selectedUser.user_id, firstname: editForm.firstname, lastname: editForm.lastname, email: editForm.email, phone: editForm.phone, address: editForm.address });
      if (selectedUser.role === 'mechanic' && editForm.specialty !== undefined) {
        await updateUserSpecialty(selectedUser.user_id, editForm.specialty);
      }
      setUsers(prev => prev.map(u => u.user_id === selectedUser.user_id ? { ...u, ...editForm } : u));
      setManageModalOpen(false);
      setSelectedUser(null);
    } catch (e: unknown) { console.error('Failed to save user updates', e); alert('Failed to save changes'); }
    finally { setSavingUser(false); }
  };

  if (error)  return <p className="error-message">{error}</p>;
  if (!users) return <p className="loading-message">Loading users...</p>;

  const mechanics = users.filter(u => u.role === 'mechanic');
  const customers = users.filter(u => u.role === 'customer');
  const staff     = users.filter(u => u.role === 'staff');

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2>User Accounts ({users.length})</h2>
        <button onClick={() => setShowModal(true)} style={{ padding: '0.5rem 1.1rem', background: '#4CAF50', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '0.9rem', fontWeight: 600 }}>
          + Add User
        </button>
      </div>

      {/* ── Mechanics ── */}
      <h3 style={{ marginTop: '2rem' }}>Mechanic Accounts ({mechanics.length})</h3>
      {mechanics.length === 0 ? <p style={{ color: '#666' }}>No mechanics found.</p> : (
        <div className="table-wrapper">
          <table className="user-table">
            <thead>
              <tr>
                <th>Photo</th><th>ID</th><th>Name</th><th>Email</th><th>Phone</th>
                <th>Role</th><th>Specialty</th><th>Availability</th><th>Joined</th><th>Action</th>
              </tr>
            </thead>
            <tbody>
              {mechanics.map((user, index) => (
                <MechanicRow
                  key={`mechanic-${index}`}
                  user={user} idx={index}
                  onRoleChange={roleDropdown}
                  onSpecialtyUpdated={(spec) => setUsers(prev => prev.map(u => u.user_id === user.user_id ? { ...u, specialty: spec } : u))}
                  actionCell={manageBtn(user)}
                  formatDate={formatDate}
                  availabilityBadge={availabilityBadge}
                  avatar={<UserAvatar user={user} />}
                />
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* ── Customers ── */}
      <h3 style={{ marginTop: '2rem' }}>Customer Accounts ({customers.length})</h3>
      {customers.length === 0 ? <p style={{ color: '#666' }}>No customers found.</p> : (
        <div className="table-wrapper">
          <table className="user-table">
            <thead>
              <tr>
                <th>Photo</th><th>ID</th><th>Name</th><th>Email</th><th>Phone</th>
                <th>Address</th><th>Role</th><th>Joined</th><th>Action</th>
              </tr>
            </thead>
            <tbody>
              {customers.map((user, index) => (
                <tr key={`customer-${index}`}>
                  <td><UserAvatar user={user} /></td>
                  <td>{user.user_id}</td>
                  <td>{user.firstname} {user.lastname}</td>
                  <td>{user.email}</td>
                  <td>{user.phone || '—'}</td>
                  <td className="address-cell">{user.address || '—'}</td>
                  <td>{roleDropdown(user, ['customer', 'mechanic', 'staff'], `customer-${index}`)}</td>
                  <td>{formatDate(user.created_at)}</td>
                  <td>{manageBtn(user)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* ── Staff ── */}
      <h3 style={{ marginTop: '2rem' }}>Staff Accounts ({staff.length})</h3>
      {staff.length === 0 ? <p style={{ color: '#666' }}>No staff found.</p> : (
        <div className="table-wrapper">
          <table className="user-table">
            <thead>
              <tr>
                <th>Photo</th><th>ID</th><th>Name</th><th>Email</th><th>Phone</th>
                <th>Address</th><th>Role</th><th>Joined</th><th>Action</th>
              </tr>
            </thead>
            <tbody>
              {staff.map((user, index) => (
                <tr key={`staff-${index}`}>
                  <td><UserAvatar user={user} /></td>
                  <td>{user.user_id}</td>
                  <td>{user.firstname} {user.lastname}</td>
                  <td>{user.email}</td>
                  <td>{user.phone || '—'}</td>
                  <td className="address-cell">{user.address || '—'}</td>
                  <td>{roleDropdown(user, ['staff', 'mechanic', 'customer'], `staff-${index}`)}</td>
                  <td>{formatDate(user.created_at)}</td>
                  <td>{manageBtn(user)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* ── Manage Modal ── */}
      {manageModalOpen && selectedUser && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1100 }}>
          <div style={{ backgroundColor: '#fff', padding: '1.75rem', borderRadius: '8px', width: '520px', maxHeight: '90vh', overflowY: 'auto' }}>
            {/* Avatar preview at top of modal */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', marginBottom: '1.25rem' }}>
              <UserAvatar user={selectedUser} />
              <div>
                <h3 style={{ margin: 0, fontSize: '1rem' }}>{selectedUser.firstname} {selectedUser.lastname}</h3>
                <span style={{ fontSize: '0.75rem', color: '#888' }}>ID {selectedUser.user_id} · {selectedUser.role}</span>
              </div>
            </div>
            <div style={{ display: 'grid', gap: '0.9rem' }}>
              {([
                { label: 'First Name', key: 'firstname' },
                { label: 'Last Name',  key: 'lastname'  },
                { label: 'Email',      key: 'email'     },
                { label: 'Phone',      key: 'phone'     },
              ] as const).map(({ label, key }) => (
                <div key={key}>
                  <label style={{ fontSize: '0.8rem', fontWeight: 600 }}>{label}</label>
                  <input value={editForm[key] || ''} onChange={e => setEditForm(f => ({ ...f, [key]: e.target.value }))} style={inputStyle} />
                </div>
              ))}
              <div>
                <label style={{ fontSize: '0.8rem', fontWeight: 600 }}>Address</label>
                <textarea value={editForm.address || ''} onChange={e => setEditForm(f => ({ ...f, address: e.target.value }))} style={{ ...inputStyle, minHeight: '70px', resize: 'vertical' }} />
              </div>
              {selectedUser.role === 'mechanic' && (
                <>
                  <div>
                    <label style={{ fontSize: '0.8rem', fontWeight: 600 }}>Specialty</label>
                    <div style={{ display: 'flex', gap: '6px' }}>
                      <input value={editForm.specialty || ''} onChange={e => setEditForm(f => ({ ...f, specialty: e.target.value }))} style={{ ...inputStyle, flex: 1 }} placeholder="e.g. Engine Repair" />
                      <button onClick={() => setEditForm(f => ({ ...f, specialty: '' }))} style={secondaryBtnStyle}>Clear</button>
                    </div>
                  </div>
                  <div>
                    <label style={{ fontSize: '0.8rem', fontWeight: 600 }}>Availability</label>
                    <select value={editForm.availability ?? 'offline'} onChange={e => setEditForm(f => ({ ...f, availability: e.target.value as 'available' | 'busy' | 'offline' }))} style={inputStyle}>
                      <option value="available">Available</option>
                      <option value="busy">Busy</option>
                      <option value="offline">Offline</option>
                    </select>
                  </div>
                </>
              )}
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1.25rem', gap: '0.6rem' }} className="manage-modal-actions">
              <button onClick={() => { setManageModalOpen(false); setSelectedUser(null); }} style={secondaryBtnStyle} disabled={savingUser}>Cancel</button>
              <button onClick={saveManagedUser} style={primaryBtnStyle} disabled={savingUser}>{savingUser ? 'Saving...' : 'Save Changes'}</button>
            </div>
          </div>
        </div>
      )}

      {/* ── Add User Modal ── */}
      {showModal && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 }}>
          <div style={{ backgroundColor: 'white', padding: '2rem', borderRadius: '8px', width: '500px', maxHeight: '90vh', overflowY: 'auto' }}>
            <h3 style={{ marginTop: 0 }}>Add New User</h3>
            {([
              { label: 'First Name *', key: 'firstname', type: 'text'     },
              { label: 'Last Name *',  key: 'lastname',  type: 'text'     },
              { label: 'Email *',      key: 'email',     type: 'email'    },
              { label: 'Password *',   key: 'password',  type: 'password' },
              { label: 'Phone (Optional)', key: 'phone', type: 'text'     },
            ] as const).map(({ label, key, type }) => (
              <div key={key} style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>{label}</label>
                <input type={type} value={formData[key]} onChange={e => setFormData({ ...formData, [key]: e.target.value })} style={{ width: '100%', padding: '0.5rem', border: '1px solid #ccc', borderRadius: '4px', fontSize: '0.95rem' }} />
              </div>
            ))}
            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>Role</label>
              <select value={formData.role} onChange={e => setFormData({ ...formData, role: e.target.value })} style={{ width: '100%', padding: '0.5rem', border: '1px solid #ccc', borderRadius: '4px', fontSize: '0.95rem' }}>
                <option value="customer">Customer</option>
                <option value="mechanic">Mechanic</option>
                <option value="staff">Staff</option>
              </select>
            </div>
            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>Address (Optional)</label>
              <textarea value={formData.address} onChange={e => setFormData({ ...formData, address: e.target.value })} style={{ width: '100%', padding: '0.5rem', border: '1px solid #ccc', borderRadius: '4px', fontSize: '0.95rem', minHeight: '80px', resize: 'vertical' }} />
            </div>
            <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
              <button onClick={() => { setShowModal(false); setFormData({ firstname: '', lastname: '', email: '', password: '', role: 'customer', phone: '', address: '' }); }} style={secondaryBtnStyle}>Cancel</button>
              <button onClick={handleCreate} style={primaryBtnStyle}>Create User</button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        .table-wrapper { width: 100%; overflow-x: auto; }
        .user-table {
          width: 100%; border-collapse: collapse; margin-top: 1rem;
          background-color: #fff; box-shadow: 0 0 5px rgba(0,0,0,0.1); min-width: 750px;
        }
        .user-table th, .user-table td {
          border: 1px solid #ccc; padding: 0.65rem 0.75rem;
          text-align: left; font-size: 0.9rem; vertical-align: middle; white-space: nowrap;
        }
        .user-table th { background-color: #eee; font-weight: 600; }
        .user-table tbody tr:hover { background-color: #f9f9f9; }
        .address-cell { white-space: normal; max-width: 180px; font-size: 0.82rem; color: #555; }
        .manage-modal-actions button { min-width: 70px; }
        .status-dropdown { border: none; background-color: transparent; font-size: 0.9rem; font-family: inherit; color: inherit; cursor: pointer; padding: 4px; }
        .error-message { color: red; font-weight: bold; padding: 1rem; }
        .loading-message { color: #666; padding: 1rem; }
      `}</style>
    </div>
  );
};

export default ViewUsers;

// ─── MechanicRow ─────────────────────────────────────────────────
interface MechanicRowProps {
  user: User;
  idx: number;
  onRoleChange: (user: User, options: string[], key: string) => React.ReactNode;
  onSpecialtyUpdated: (specialty: string) => void;
  actionCell?: React.ReactNode;
  avatar: React.ReactNode;
  formatDate: (d?: string) => string;
  availabilityBadge: (s?: string) => React.ReactNode;
}

const MechanicRow: React.FC<MechanicRowProps> = ({ user, idx, onRoleChange, onSpecialtyUpdated, actionCell, avatar, formatDate, availabilityBadge }) => {
  const [editing, setEditing]   = useState(false);
  const [localSpec, setLocalSpec] = useState(user.specialty || '');
  const [saving, setSaving]     = useState(false);

  const saveSpecialty = async () => {
    if (!localSpec.trim()) { setEditing(false); return; }
    try {
      setSaving(true);
      await updateUserSpecialty(user.user_id, localSpec.trim());
      onSpecialtyUpdated(localSpec.trim());
    } catch (e: unknown) {
      console.error('Failed to update specialty', e);
    } finally { setSaving(false); setEditing(false); }
  };

  return (
    <tr>
      <td>{avatar}</td>
      <td>{user.user_id}</td>
      <td>{user.firstname} {user.lastname}</td>
      <td>{user.email}</td>
      <td>{user.phone || '—'}</td>
      <td>{onRoleChange(user, ['mechanic', 'staff', 'customer'], `mechanic-${idx}`)}</td>
      <td>
        {editing ? (
          <div style={{ display: 'flex', gap: '4px' }}>
            <input value={localSpec} onChange={e => setLocalSpec(e.target.value)} style={{ padding: '4px', fontSize: '0.85rem', flex: 1 }} placeholder="Enter specialty" disabled={saving} />
            <button onClick={saveSpecialty} disabled={saving} style={{ padding: '4px 8px', fontSize: '0.75rem', background: '#4CAF50', color: '#fff', border: 'none', borderRadius: '3px', cursor: 'pointer' }}>{saving ? 'Saving..' : 'Save'}</button>
            <button onClick={() => { setEditing(false); setLocalSpec(user.specialty || ''); }} disabled={saving} style={{ padding: '4px 8px', fontSize: '0.75rem', background: '#ccc', color: '#333', border: 'none', borderRadius: '3px', cursor: 'pointer' }}>Cancel</button>
          </div>
        ) : (
          <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            {user.specialty || <span style={{ color: '#999' }}>None</span>}
            <button onClick={() => setEditing(true)} style={{ padding: '2px 6px', fontSize: '0.65rem', background: '#2196F3', color: '#fff', border: 'none', borderRadius: '3px', cursor: 'pointer' }}>Edit</button>
          </span>
        )}
      </td>
      <td>{availabilityBadge(user.availability)}</td>
      <td>{formatDate(user.created_at)}</td>
      <td>{actionCell}</td>
    </tr>
  );
};

// ─── Styles
const inputStyle: React.CSSProperties = {
  width: '100%', padding: '0.5rem', border: '1px solid #ccc', borderRadius: '4px', fontSize: '0.85rem'
};
const primaryBtnStyle: React.CSSProperties = {
  padding: '0.55rem 1.1rem', background: '#4CAF50', color: '#fff', border: 'none', borderRadius: '4px', fontSize: '0.8rem', cursor: 'pointer', fontWeight: 600
};
const secondaryBtnStyle: React.CSSProperties = {
  padding: '0.55rem 1.1rem', background: '#ccc', color: '#333', border: 'none', borderRadius: '4px', fontSize: '0.8rem', cursor: 'pointer'
};
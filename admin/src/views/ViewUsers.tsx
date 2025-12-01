import React, { useEffect, useState } from 'react';
import { getAllUserAcc, updateUserRole, createUser, updateUserSpecialty, updateUserGeneral } from '../services/userService';

interface User {
  user_id: number;
  firstname: string;
  lastname: string;
  email: string;
  role: string;
  specialty?: string;
}

const ViewUsers: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    firstname: '',
    lastname: '',
    email: '',
    password: '',
    role: 'customer',
    phone: '',
    address: ''
  });
  const [manageModalOpen, setManageModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [editForm, setEditForm] = useState<{ firstname?: string; lastname?: string; email?: string; phone?: string; address?: string; specialty?: string }>({});
  const [savingUser, setSavingUser] = useState(false);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const response = await getAllUserAcc();
        console.log('📡 Raw response from API:', response);

        const data = Array.isArray(response?.data) ? response.data : [];
        console.log('✅ Parsed user data:', data);
        console.log('📊 Number of users:', data.length);

        setUsers(data);
      } catch (err) {
        console.error('❌ Error fetching users:', err);
        setError('Failed to load users.');
      }
    };

    fetchUsers();
  }, []);

  const roleDropdown = (user: User, options: string[], key: string) => (
    <select
      value={user.role}
      className="status-dropdown"
      key={`role-${key}`}
      onChange={async (e) => {
        const newRole = e.target.value;
        console.log(`🔄 Attempting to update role for user ${user.user_id}: ${user.role} → ${newRole}`);

        setUsers((prev) =>
          prev.map((u) =>
            u.user_id === user.user_id ? { ...u, role: newRole } : u
          )
        );

        try {
          const result = await updateUserRole(user.user_id, newRole);
          console.log(`✅ updateUserRole response for user ${user.user_id}:`, result);
        } catch (err) {
          console.error(`❌ Failed to update role for user ${user.user_id}:`, err);
        }
      }}
    >
      {options.map((opt) => (
        <option key={opt} value={opt}>
          {opt}
        </option>
      ))}
    </select>
  );

  const handleCreate = async () => {
    if (!formData.firstname || !formData.lastname || !formData.email || !formData.password) {
      alert('Please fill in all required fields');
      return;
    }

    try {
      await createUser(formData);
      setShowModal(false);
      setFormData({
        firstname: '',
        lastname: '',
        email: '',
        password: '',
        role: 'customer',
        phone: '',
        address: ''
      });
      // Refresh users list
      const response = await getAllUserAcc();
      const data = Array.isArray(response?.data) ? response.data : [];
      setUsers(data);
    } catch (err) {
      console.error('❌ Failed to create user:', err);
      alert('Failed to create user');
    }
  };

  if (error) return <p className="error-message">{error}</p>;
  if (!users)
    return <p className="loading-message">Loading users...</p>;

  // Separate lists
  const mechanics = users.filter(u => u.role === 'mechanic');
  const customers = users.filter(u => u.role === 'customer');
  const staff = users.filter(u => u.role === 'staff');

  const openManage = (user: User) => {
    setSelectedUser(user);
    setEditForm({
      firstname: user.firstname,
      lastname: user.lastname,
      email: user.email,
      phone: (user as any).phone || '',
      address: (user as any).address || '',
      specialty: user.specialty || ''
    });
    setManageModalOpen(true);
  };

  const saveManagedUser = async () => {
    if (!selectedUser) return;
    try {
      setSavingUser(true);
      await updateUserGeneral({
        user_id: selectedUser.user_id,
        firstname: editForm.firstname,
        lastname: editForm.lastname,
        email: editForm.email,
        phone: editForm.phone,
        address: editForm.address,
      });
      if (selectedUser.role === 'mechanic' && editForm.specialty !== undefined) {
        if (editForm.specialty === '') {
          // clear specialty by sending empty string (backend will keep unless logic changed); optional future: separate endpoint
          await updateUserSpecialty(selectedUser.user_id, '');
        } else {
          await updateUserSpecialty(selectedUser.user_id, editForm.specialty);
        }
      }
      // Refresh or update local state
      setUsers(prev => prev.map(u => u.user_id === selectedUser.user_id ? { ...u, ...editForm } : u));
      setManageModalOpen(false);
      setSelectedUser(null);
    } catch (e) {
      console.error('Failed to save user updates', e);
      alert('Failed to save changes');
    } finally {
      setSavingUser(false);
    }
  };

  return (
    <div className="user-container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2>User Accounts ({users.length})</h2>
        {/* <button 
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
          Add User
        </button> */}
      </div>

      {/* Mechanics Table */}
      <h3 style={{ marginTop: '2rem' }}>Mechanic Accounts ({mechanics.length})</h3>
      {mechanics.length === 0 ? (
        <p style={{ color: '#666' }}>No mechanics found.</p>
      ) : (
        <table className="user-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Specialty</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {mechanics.map((user, index) => (
              <MechanicRow key={`mechanic-${index}`} user={user} idx={index} onRoleChange={roleDropdown} onSpecialtyUpdated={(spec) => {
                setUsers(prev => prev.map(u => u.user_id === user.user_id ? { ...u, specialty: spec } : u));
              }} actionCell={<button onClick={() => openManage(user)} style={{ padding: '4px 8px', fontSize: '0.7rem', background: '#673AB7', color: '#fff', border: 'none', borderRadius: '3px', cursor: 'pointer' }}>Manage</button>} />
            ))}
          </tbody>
        </table>
      )}

      {/* Customers Table */}
      <h3 style={{ marginTop: '2rem' }}>Customer Accounts ({customers.length})</h3>
      {customers.length === 0 ? (
        <p style={{ color: '#666' }}>No customers found.</p>
      ) : (
        <table className="user-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {customers.map((user, index) => (
              <tr key={`customer-${index}`}>
                <td>{user.user_id}</td>
                <td>{user.firstname} {user.lastname}</td>
                <td>{user.email}</td>
                <td>{roleDropdown(user, ['customer', 'mechanic', 'staff'], `customer-${index}`)}</td>
                <td><button onClick={() => openManage(user)} style={{ padding: '4px 8px', fontSize: '0.7rem', background: '#673AB7', color: '#fff', border: 'none', borderRadius: '3px', cursor: 'pointer' }}>Manage</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {/* Staff Table */}
      <h3 style={{ marginTop: '2rem' }}>Staff Accounts ({staff.length})</h3>
      {staff.length === 0 ? (
        <p style={{ color: '#666' }}>No staff found.</p>
      ) : (
        <table className="user-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {staff.map((user, index) => (
              <tr key={`staff-${index}`}>
                <td>{user.user_id}</td>
                <td>{user.firstname} {user.lastname}</td>
                <td>{user.email}</td>
                <td>{roleDropdown(user, ['staff', 'mechanic', 'customer'], `staff-${index}`)}</td>
                <td><button onClick={() => openManage(user)} style={{ padding: '4px 8px', fontSize: '0.7rem', background: '#673AB7', color: '#fff', border: 'none', borderRadius: '3px', cursor: 'pointer' }}>Manage</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {/* Manage User Modal */}
      {manageModalOpen && selectedUser && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex',
          justifyContent: 'center', alignItems: 'center', zIndex: 1100
        }}>
          <div style={{ backgroundColor: '#fff', padding: '1.75rem', borderRadius: '8px', width: '520px', maxHeight: '90vh', overflowY: 'auto' }}>
            <h3 style={{ marginTop: 0 }}>Manage User (ID {selectedUser.user_id})</h3>
            <div style={{ display: 'grid', gap: '0.9rem' }}>
              <div>
                <label style={{ fontSize: '0.8rem', fontWeight: 600 }}>First Name</label>
                <input value={editForm.firstname || ''} onChange={e => setEditForm(f => ({ ...f, firstname: e.target.value }))} style={inputStyle} />
              </div>
              <div>
                <label style={{ fontSize: '0.8rem', fontWeight: 600 }}>Last Name</label>
                <input value={editForm.lastname || ''} onChange={e => setEditForm(f => ({ ...f, lastname: e.target.value }))} style={inputStyle} />
              </div>
              <div>
                <label style={{ fontSize: '0.8rem', fontWeight: 600 }}>Email</label>
                <input value={editForm.email || ''} onChange={e => setEditForm(f => ({ ...f, email: e.target.value }))} style={inputStyle} />
              </div>
              <div>
                <label style={{ fontSize: '0.8rem', fontWeight: 600 }}>Phone</label>
                <input value={editForm.phone || ''} onChange={e => setEditForm(f => ({ ...f, phone: e.target.value }))} style={inputStyle} />
              </div>
              <div>
                <label style={{ fontSize: '0.8rem', fontWeight: 600 }}>Address</label>
                <textarea value={editForm.address || ''} onChange={e => setEditForm(f => ({ ...f, address: e.target.value }))} style={{ ...inputStyle, minHeight: '70px', resize: 'vertical' }} />
              </div>
              {selectedUser.role === 'mechanic' && (
                <div>
                  <label style={{ fontSize: '0.8rem', fontWeight: 600 }}>Specialty</label>
                  <div style={{ display: 'flex', gap: '6px' }}>
                    <input value={editForm.specialty || ''} onChange={e => setEditForm(f => ({ ...f, specialty: e.target.value }))} style={{ ...inputStyle, flex: 1 }} placeholder="e.g. Engine Repair" />
                    <button onClick={() => setEditForm(f => ({ ...f, specialty: '' }))} style={secondaryBtnStyle}>Clear</button>
                  </div>
                </div>
              )}
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1.25rem', gap: '0.6rem' }} className="manage-modal-actions">
              <button
                onClick={() => { setManageModalOpen(false); setSelectedUser(null); }}
                style={secondaryBtnStyle}
                disabled={savingUser}
              >Cancel</button>
              <button
                onClick={saveManagedUser}
                style={primaryBtnStyle}
                disabled={savingUser}
              >{savingUser ? 'Saving...' : 'Save Changes'}</button>
            </div>
          </div>
        </div>
      )}

      {/* Add User Modal */}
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
            <h3 style={{ marginTop: 0 }}>Add New User</h3>
            
            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
                First Name *
              </label>
              <input
                type="text"
                value={formData.firstname}
                onChange={(e) => setFormData({ ...formData, firstname: e.target.value })}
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
                Last Name *
              </label>
              <input
                type="text"
                value={formData.lastname}
                onChange={(e) => setFormData({ ...formData, lastname: e.target.value })}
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
                Email *
              </label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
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
                Password *
              </label>
              <input
                type="password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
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
                Role
              </label>
              <select
                value={formData.role}
                onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                style={{
                  width: '100%',
                  padding: '0.5rem',
                  border: '1px solid #ccc',
                  borderRadius: '4px',
                  fontSize: '0.95rem'
                }}
              >
                <option value="customer">Customer</option>
                <option value="mechanic">Mechanic</option>
                <option value="staff">Staff</option>
              </select>
            </div>

            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
                Phone (Optional)
              </label>
              <input
                type="text"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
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
                Address (Optional)
              </label>
              <textarea
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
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

            <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
              <button
                onClick={() => {
                  setShowModal(false);
                  setFormData({
                    firstname: '',
                    lastname: '',
                    email: '',
                    password: '',
                    role: 'customer',
                    phone: '',
                    address: ''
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
                onClick={handleCreate}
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
                Create User
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        .user-container {
          padding: 2rem;
          max-width: 1000px;
          margin: auto;
        }
        .user-container h2 {
          margin-top: 2rem;
          color: #333;
          font-size: 1.5rem;
        }
        .user-table {
          width: 100%;
          border-collapse: collapse;
          margin-top: 1rem;
          background-color: #fff;
          box-shadow: 0 0 5px rgba(0,0,0,0.1);
        }
        .user-table th,
        .user-table td {
          border: 1px solid #ccc;
          padding: 0.75rem;
          text-align: left;
          font-size: 0.95rem;
        }
        .user-table th {
          background-color: #eee;
          font-weight: 600;
        }
        .manage-modal-actions button { min-width: 70px; }
        .status-dropdown {
          border: none;
          background-color: transparent;
          font-size: 0.9rem;
          font-family: inherit;
          color: inherit;
          cursor: pointer;
          padding: 4px;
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

export default ViewUsers;

// Inline component for mechanic row with editable specialty
interface MechanicRowProps {
  user: User;
  idx: number;
  onRoleChange: (user: User, options: string[], key: string) => React.ReactNode;
  onSpecialtyUpdated: (specialty: string) => void;
  actionCell?: React.ReactNode;
}

const MechanicRow: React.FC<MechanicRowProps> = ({ user, idx, onRoleChange, onSpecialtyUpdated, actionCell }) => {
  const [editing, setEditing] = useState(false);
  const [localSpec, setLocalSpec] = useState(user.specialty || '');
  const [saving, setSaving] = useState(false);

  const saveSpecialty = async () => {
    if (!localSpec.trim()) {
      // allow clearing -> send empty? decide: skip if blank
      setEditing(false);
      return;
    }
    try {
      setSaving(true);
      await updateUserSpecialty(user.user_id, localSpec.trim());
      onSpecialtyUpdated(localSpec.trim());
    } catch (e) {
      console.error('Failed to update specialty', e);
    } finally {
      setSaving(false);
      setEditing(false);
    }
  };

  return (
    <tr key={`mechanic-${idx}`}>
      <td>{user.user_id}</td>
      <td>{user.firstname} {user.lastname}</td>
      <td>{user.email}</td>
      <td>{onRoleChange(user, ['mechanic', 'staff', 'customer'], `mechanic-${idx}`)}</td>
      <td>
        {editing ? (
          <div style={{ display: 'flex', gap: '4px' }}>
            <input
              value={localSpec}
              onChange={(e) => setLocalSpec(e.target.value)}
              style={{ padding: '4px', fontSize: '0.85rem', flex: 1 }}
              placeholder="Enter specialty"
              disabled={saving}
            />
            <button
              onClick={saveSpecialty}
              disabled={saving}
              style={{ padding: '4px 8px', fontSize: '0.75rem', background: '#4CAF50', color: '#fff', border: 'none', borderRadius: '3px', cursor: 'pointer' }}>
              {saving ? 'Saving..' : 'Save'}
            </button>
            <button
              onClick={() => { setEditing(false); setLocalSpec(user.specialty || ''); }}
              disabled={saving}
              style={{ padding: '4px 8px', fontSize: '0.75rem', background: '#ccc', color: '#333', border: 'none', borderRadius: '3px', cursor: 'pointer' }}>
              Cancel
            </button>
          </div>
        ) : (
          <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            {user.specialty || <span style={{ color: '#999' }}>None</span>}
            <button
              onClick={() => setEditing(true)}
              style={{ padding: '2px 6px', fontSize: '0.65rem', background: '#2196F3', color: '#fff', border: 'none', borderRadius: '3px', cursor: 'pointer' }}
            >Edit</button>
          </span>
        )}
      </td>
      <td>{actionCell}</td>
    </tr>
  );
};

// Reusable styles (kept simple to minimize patch size)
const inputStyle: React.CSSProperties = {
  width: '100%', padding: '0.5rem', border: '1px solid #ccc', borderRadius: '4px', fontSize: '0.85rem'
};
const primaryBtnStyle: React.CSSProperties = {
  padding: '0.55rem 1.1rem', background: '#4CAF50', color: '#fff', border: 'none', borderRadius: '4px', fontSize: '0.8rem', cursor: 'pointer', fontWeight: 600
};
const secondaryBtnStyle: React.CSSProperties = {
  padding: '0.55rem 1.1rem', background: '#ccc', color: '#333', border: 'none', borderRadius: '4px', fontSize: '0.8rem', cursor: 'pointer'
};

// Manage Modal component
// (Placed at bottom to keep patch minimal; could be refactored later)
// Render after main component for selectedUser
// We inject below root return using conditional outside component scope not possible; integrate inside main component instead.

import React, { useEffect, useState } from 'react';
import { getAllUserAcc, updateUserRole, createUser } from '../services/userService';

interface User {
  user_id: number;
  firstname: string;
  lastname: string;
  email: string;
  role: string;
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
  if (!users || users.length === 0)
    return <p className="loading-message">Loading or no users found.</p>;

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

      <table className="user-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Email</th>
            <th>Role</th>
          </tr>
        </thead>
        <tbody>
          {users.map((user, index) => (
            <tr key={`user-${index}`}>
              <td>{user.user_id}</td>
              <td>{user.firstname} {user.lastname}</td>
              <td>{user.email}</td>
              <td>
                {roleDropdown(user, ['staff', 'mechanic', 'customer'], `user-${index}`)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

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

import React, { useEffect, useState } from 'react';
import { getAllUserAcc, updateUserRole } from '../services/userService';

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
        console.log(`🔄 Changing role for user ${user.user_id} from ${user.role} → ${newRole}`);

        setUsers((prev) =>
          prev.map((u) =>
            u.user_id === user.user_id ? { ...u, role: newRole } : u
          )
        );

        try {
          await updateUserRole(user.user_id, newRole);
          console.log(`✅ Role updated successfully for user ${user.user_id}`);
        } catch (err) {
          console.error(`❌ Failed to update role for user ${user.user_id}:`, err);
          alert('Error updating role');

          setUsers((prev) =>
            prev.map((u) =>
              u.user_id === user.user_id ? { ...u, role: user.role } : u
            )
          );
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

  if (error) return <p className="error-message">{error}</p>;
  if (!users || users.length === 0)
    return <p className="loading-message">Loading or no users found.</p>;

  return (
    <div className="user-container">
      <h2>User Accounts ({users.length})</h2>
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

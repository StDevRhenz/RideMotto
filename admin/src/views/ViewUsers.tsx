import React, { useEffect, useState, useMemo } from 'react';
import toast from 'react-hot-toast';
import { getAllUserAcc, updateUser, createUser, updateUserProfileImage } from '../services/userService';
import type { User, UserAvailability, UserRole } from '@/types/user.types';
import { 
  Users, 
  UserCheck, 
  Wrench, 
  ShieldCheck, 
  Search, 
  Plus, 
  Filter
} from 'lucide-react';
import { getImageUrl } from "@/utils/Helpers";
import { useRef } from 'react';
import Loading from '@/components/Loading';
import { useAuthStore } from '@/store/authStore';
import ImageCropDropzone, { type ImageCropDropzoneHandle } from '@/components/ProfileImageUploader';

interface StatCardProps {
  label: string;
  value: number;
  icon: React.ReactNode;
  bgColor: string;
}

type UserSortConfig = {
  field: 'name' | 'email' | 'created_at';
  order: 'asc' | 'desc';
};

type ManagedImageUpdateResult = {
  user?: Pick<User, 'image_url'>;
  image_url?: string;
};

const StatCard: React.FC<StatCardProps> = ({ label, value, icon, bgColor }) => (
  <div style={styles.statCard}>
    <div style={{ ...styles.statIconContainer, backgroundColor: bgColor }}>
      {icon}
    </div>
    <div>
      <p style={styles.statLabel}>{label}</p>
      <p style={styles.statValue}>{value}</p>
    </div>
  </div>
);


const RoleBadge: React.FC<{ role: string }> = ({ role }) => {
  const normalizedRole = role.toLowerCase();
  let badgeStyles = { backgroundColor: '#F3F4F6', color: '#374151' };
  
  if (normalizedRole === 'admin') {
    badgeStyles = { backgroundColor: '#FEF3C7', color: '#92400E' };
  } else if (normalizedRole === 'mechanic') {
    badgeStyles = { backgroundColor: '#DBEAFE', color: '#1E40AF' };
  } else if (normalizedRole === 'customer') {
    badgeStyles = { backgroundColor: '#F3E8FF', color: '#6B21A8' };
  }

  const label = normalizedRole === 'admin' ? 'Admin' : role.charAt(0).toUpperCase() + role.slice(1);

  return (
    <span style={{ ...styles.badge, ...badgeStyles }}>
      {label}
    </span>
  );
};

const AvailabilityBadge: React.FC<{ status?: string }> = ({ status }) => {
  const normalizedStatus = status?.toLowerCase() || 'offline';
  let badgeStyles = { backgroundColor: '#F3F4F6', color: '#374151' };
  
  if (normalizedStatus === 'available') {
    badgeStyles = { backgroundColor: '#DCFCE7', color: '#166534' };
  } else if (normalizedStatus === 'busy') {
    badgeStyles = { backgroundColor: '#FEF9C3', color: '#854D0E' };
  } else if (normalizedStatus === 'offline') {
    badgeStyles = { backgroundColor: '#FEE2E2', color: '#991B1B' };
  }

  return (
    <span style={{ ...styles.badge, ...badgeStyles }}>
      {normalizedStatus.charAt(0).toUpperCase() + normalizedStatus.slice(1)}
    </span>
  );
};

const ViewUsers: React.FC = () => {
  const authUser = useAuthStore((state) => state.user);
  const token = useAuthStore((state) => state.token);
  const refreshToken = useAuthStore((state) => state.refreshToken);
  const setAuth = useAuthStore((state) => state.setAuth);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState<{
    firstname: string;
    lastname: string;
    email: string;
    password: string;
    confirmPassword: string;
    role: UserRole;
    phone: string;
    address: string;
  }>({ firstname: '', lastname: '', email: '', password: '', confirmPassword: '', role: 'customer', phone: '', address: '' });
  const [manageModalOpen, setManageModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [editForm, setEditForm] = useState<{
    firstname?: string; lastname?: string; email?: string;
    phone?: string; address?: string; specialty?: string;
    availability?: 'available' | 'busy' | 'offline';
    role?: UserRole;
  }>({});
  const [savingUser, setSavingUser] = useState(false);
  const [editingRoleId, setEditingRoleId] = useState<number | null>(null);
  const [editingAvailabilityId, setEditingAvailabilityId] = useState<number | null>(null);

  const [isSortPopoverOpen, setIsSortPopoverOpen] = useState(false);
  const [sortConfig, setSortConfig] = useState<UserSortConfig>({ field: 'name', order: 'asc' });
  const sortPopoverRef = useRef<HTMLDivElement>(null);
  const sortButtonRef = useRef<HTMLButtonElement>(null);
  const manageCropRef = useRef<ImageCropDropzoneHandle>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        isSortPopoverOpen &&
        sortPopoverRef.current &&
        !sortPopoverRef.current.contains(event.target as Node) &&
        sortButtonRef.current &&
        !sortButtonRef.current.contains(event.target as Node)
      ) {
        setIsSortPopoverOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isSortPopoverOpen]);

  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('All Roles');
  const [hoveredUserId, setHoveredUserId] = useState<number | null>(null);
  const [manageImageFile, setManageImageFile] = useState<File | null>(null);
  const [manageImagePreview, setManageImagePreview] = useState('');

  const handleRoleChange = async (user: User, newRole: UserRole) => {
    try {
      setSavingUser(true);
      await updateUser({
        user_id: user.user_id,
        role: newRole,
      });
      await fetchUsers();
      setEditingRoleId(null);
      toast.success(`Role updated to ${newRole} for ${user.firstname}`);
    } catch (err) {
      console.error('Error updating role:', err);
      toast.error('Failed to update role');
    } finally {
      setSavingUser(false);
    }
  };

  const handleAvailabilityChange = async (user: User, newStatus: UserAvailability) => {
    try {
      setSavingUser(true);
      await updateUser({
        user_id: user.user_id,
        availability: newStatus,
      });
      await fetchUsers();
      setEditingAvailabilityId(null);
      toast.success(`Availability set to ${newStatus} for ${user.firstname}`);
    } catch (err) {
      console.error('Error updating availability:', err);
      toast.error('Failed to update availability');
    } finally {
      setSavingUser(false);
    }
  };

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const response = await getAllUserAcc();
      setUsers(Array.isArray(response?.data) ? response.data : []);
    } catch (err: unknown) {
      console.error('Error fetching users:', err);
      toast.error('Failed to load users');
      setError('Failed to load users.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchUsers(); }, []);

  const stats = useMemo(() => {
    return {
      total: users.length,
      customers: users.filter(u => u.role === 'customer').length,
      mechanics: users.filter(u => u.role === 'mechanic').length,
      admins: users.filter(u => u.role === 'admin').length,
    };
  }, [users]);

  const filteredUsers = useMemo(() => {
    return users.filter(user => {
      const fullName = `${user.firstname} ${user.lastname}`.toLowerCase();
      const matchesSearch = fullName.includes(searchTerm.toLowerCase()) || 
                           user.email.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesRole = roleFilter === 'All Roles' ||
             (roleFilter.toLowerCase() === 'admin' && user.role === 'admin') ||
             user.role === roleFilter.toLowerCase();
      
      return matchesSearch && matchesRole;
    }).sort((a, b) => {
      const { field, order } = sortConfig;
      let comparison = 0;

      if (field === 'name') {
        const nameA = `${a.firstname} ${a.lastname}`.toLowerCase();
        const nameB = `${b.firstname} ${b.lastname}`.toLowerCase();
        comparison = nameA.localeCompare(nameB);
      } else if (field === 'email') {
        comparison = a.email.toLowerCase().localeCompare(b.email.toLowerCase());
      } else if (field === 'created_at') {
        const dA = a.created_at ? new Date(a.created_at).getTime() : 0;
        const dB = b.created_at ? new Date(b.created_at).getTime() : 0;
        comparison = dA - dB;
      }

      return order === 'asc' ? comparison : -comparison;
    });
  }, [users, searchTerm, roleFilter, sortConfig]);

  const formatDate = (dateStr?: string) =>
    dateStr ? new Date(dateStr).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }) : '—';

  const handleCreate = async () => {
    if (!formData.firstname || !formData.lastname || !formData.email || !formData.password) { 
      toast.error('Please fill in all required fields'); 
      return; 
    }
    if (formData.password !== formData.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    if (formData.password.length < 8) {
      toast.error('Password must be at least 8 characters');
      return;
    }
    const passwordNumbers = (formData.password.match(/\d/g) || []).length;
    if (passwordNumbers < 2) {
      toast.error('Password must contain at least 2 numbers');
      return;
    }
    try {
      await createUser(formData);
      setShowModal(false);
      setFormData({ firstname: '', lastname: '', email: '', password: '', confirmPassword: '', role: 'customer', phone: '', address: '' });
      await fetchUsers();
      toast.success('User created successfully!');
    } catch (err: unknown) { 
      console.error('Failed to create user:', err); 
      toast.error('Failed to create user'); 
    }
  };

  const openManage = (user: User) => {
    setSelectedUser(user);
    setEditForm({ 
      firstname: user.firstname, 
      lastname: user.lastname, 
      email: user.email, 
      phone: user.phone || '', 
      address: user.address || '', 
      specialty: user.specialty || '', 
      availability: user.availability ?? 'offline',
      role: user.role,
    });
    setManageImageFile(null);
    setManageImagePreview(user.image_url ? getImageUrl(user.image_url) : '');
    setManageModalOpen(true);
  };

  const closeManage = () => {
    manageCropRef.current?.clear();
    setManageModalOpen(false);
    setSelectedUser(null);
    setManageImageFile(null);
    setManageImagePreview('');
  };

  const saveManagedUser = async () => {
    if (!selectedUser) return;
    try {
      setSavingUser(true);
      let updatedImageUrl = selectedUser.image_url;

      await updateUser({
        user_id: selectedUser.user_id,
        firstname: editForm.firstname,
        lastname: editForm.lastname,
        email: editForm.email,
        phone: editForm.phone,
        address: editForm.address,
        role: editForm.role,
        ...(selectedUser.role === 'mechanic' && {
          specialty: editForm.specialty,
          availability: editForm.availability,
        }),
      });

      const processedManageImage = await manageCropRef.current?.getProcessedFile();
      const imageFileToUpload = processedManageImage ?? manageImageFile;

      if (imageFileToUpload) {
        const imageUpdateResult = await updateUserProfileImage({
          user_id: selectedUser.user_id,
          firstname: editForm.firstname,
          lastname: editForm.lastname,
          email: editForm.email,
          phone: editForm.phone,
          address: editForm.address,
          specialty: editForm.specialty,
          image: imageFileToUpload,
        }) as ManagedImageUpdateResult;

        updatedImageUrl =
          imageUpdateResult?.user?.image_url ??
          imageUpdateResult?.image_url ??
          updatedImageUrl;
      }

      if (authUser?.user_id === selectedUser.user_id && token && refreshToken) {
        setAuth(
          {
            ...authUser,
            firstname: editForm.firstname ?? authUser.firstname,
            lastname: editForm.lastname ?? authUser.lastname,
            email: editForm.email ?? authUser.email,
            phone: editForm.phone ?? authUser.phone,
            address: editForm.address ?? authUser.address,
            role: editForm.role ?? authUser.role,
            image_url: updatedImageUrl ?? authUser.image_url,
          },
          token,
          refreshToken,
        );
      }

      setUsers(prev =>
        prev.map(u =>
          u.user_id === selectedUser.user_id
            ? { ...u, ...editForm, image_url: updatedImageUrl }
            : u
        )
      );
      await fetchUsers();
      closeManage();
      toast.success('User details updated!');
    } catch (e: unknown) { 
      console.error('Failed to save user updates', e); 
      toast.error('Failed to save changes'); 
    }
    finally { setSavingUser(false); }
  };

  if (error) return <div style={styles.errorContainer}>{error}</div>;

  return (
    <div style={styles.pageContainer}>
      {/* Summary Cards */}
      <div style={styles.statsGrid}>
        <StatCard 
          label="Total Users" 
          value={stats.total} 
          icon={<Users style={{ color: '#2563EB' }} size={24} />} 
          bgColor="#EFF6FF" 
        />
        <StatCard 
          label="Customers" 
          value={stats.customers} 
          icon={<UserCheck style={{ color: '#F97316' }} size={24} />} 
          bgColor="#FFF7ED" 
        />
        <StatCard 
          label="Mechanics" 
          value={stats.mechanics} 
          icon={<Wrench style={{ color: '#16A34A' }} size={24} />} 
          bgColor="#F0FDF4" 
        />
        <StatCard 
          label="Admins" 
          value={stats.admins} 
          icon={<ShieldCheck style={{ color: '#DC2626' }} size={24} />} 
          bgColor="#FEF2F2" 
        />
      </div>

      {/* Filter Bar */}
      <div style={styles.filterBar}>
        <div style={styles.filterContent}>
          <div style={styles.searchContainer}>
            <label style={styles.filterLabel}>Search</label>
            <div style={styles.searchWrapper}>
              <Search style={styles.searchIcon} size={18} />
              <input 
                type="text" 
                placeholder="Search users..." 
                style={styles.searchInput}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
          
          <div style={styles.selectContainer}>
            <label style={styles.filterLabel}>Role</label>
            <select 
              style={styles.select}
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
            >
              <option>All Roles</option>
              <option>Admin</option>
              <option>Mechanic</option>
              <option>Customer</option>
            </select>
          </div>

          <div style={{ position: 'relative' }}>
            <button 
              ref={sortButtonRef}
              style={styles.sortButton}
              onClick={() => setIsSortPopoverOpen(!isSortPopoverOpen)}
            >
              <Filter size={16} />
              Sort
            </button>

            {/* ── Sort Pop-over ── */}
            {isSortPopoverOpen && (
              <div 
                ref={sortPopoverRef}
                style={styles.popover}
              >
                <div style={styles.popoverHeader}>
                  <h3 style={styles.popoverTitle}>Sort Users</h3>
                </div>
                <div style={styles.popoverBody}>
                  <div style={styles.formGroup}>
                    <label style={styles.label}>Sort By</label>
                    <select 
                      style={styles.modalInput} 
                      value={sortConfig.field} 
                      onChange={e => setSortConfig({...sortConfig, field: e.target.value as UserSortConfig['field']})}
                    >
                      <option value="name">Alphabetical (Name)</option>
                      <option value="email">Email</option>
                      <option value="created_at">Date Joined</option>
                    </select>
                  </div>
                  <div style={styles.formGroup}>
                    <label style={styles.label}>Order</label>
                    <select 
                      style={styles.modalInput} 
                      value={sortConfig.order} 
                      onChange={e => setSortConfig({...sortConfig, order: e.target.value as UserSortConfig['order']})}
                    >
                      <option value="asc">Ascending {sortConfig.field === 'name' ? '(A-Z)' : ''}</option>
                      <option value="desc">Descending {sortConfig.field === 'name' ? '(Z-A)' : ''}</option>
                    </select>
                  </div>
                </div>
                <div style={styles.popoverFooter}>
                  <button 
                    style={styles.popoverApplyBtn} 
                    onClick={() => setIsSortPopoverOpen(false)}
                  >
                    Apply
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <div style={styles.tableCard}>
        <div style={styles.tableHeaderSection}>
          <h2 style={styles.tableTitle}>All Users</h2>
          <button 
            onClick={() => setShowModal(true)}
            style={styles.addUserButton}
          >
            <Plus size={18} /> Add user
          </button>
        </div>

        <div style={styles.tableWrapper}>
          <table style={styles.table}>
            <thead>
              <tr style={styles.tableHeaderRow}>
                <th style={styles.th}>Name</th>
                <th style={styles.th}>Email</th>
                <th style={styles.th}>Phone</th>
                <th style={styles.th}>Role</th>
                <th style={styles.th}>Availability</th>
                <th style={styles.th}>Joined Date</th>
                <th style={styles.th}>Action</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <Loading variant="table" colSpan={7} message="Loading users..." />
              ) : filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={7} style={styles.emptyCell}>No users found match your criteria.</td>
                </tr>
              ) : (
                filteredUsers.map((user) => (
                  <tr 
                    key={user.user_id} 
                    style={{
                      ...styles.tableRow,
                      backgroundColor: hoveredUserId === user.user_id ? '#F8FAFC' : 'transparent',
                    }}
                    onClick={() => openManage(user)}
                    onMouseEnter={() => setHoveredUserId(user.user_id)}
                    onMouseLeave={() => setHoveredUserId(null)}
                  >
                    <td style={styles.td}>
                      <div style={styles.userInfo}>
                        <div style={styles.avatar}>
                          {user.image_url ? (
                            <img src={getImageUrl(user.image_url)} alt="" style={styles.avatarImage} />
                          ) : (
                            `${user.firstname[0]}${user.lastname[0]}`.toUpperCase()
                          )}
                        </div>
                        <span style={styles.userName}>{user.firstname} {user.lastname}</span>
                      </div>
                    </td>
                    <td style={styles.textCell}>{user.email}</td>
                    <td style={styles.textCell}>{user.phone || "—"}</td>
                    <td style={styles.td}>
                      {editingRoleId === user.user_id ? (
                        <select 
                          style={styles.inlineSelect}
                          value={user.role}
                          onChange={(e) => handleRoleChange(user, e.target.value as UserRole)}
                          onBlur={() => setEditingRoleId(null)}
                          autoFocus
                        >
                          <option value="admin">Admin</option>
                          <option value="mechanic">Mechanic</option>
                          <option value="customer">Customer</option>
                        </select>
                      ) : (
                        <div onClick={() => setEditingRoleId(user.user_id)} style={{ cursor: 'pointer', display: 'inline-block' }}>
                          <RoleBadge role={user.role} />
                        </div>
                      )}
                    </td>
                    <td style={styles.td}>
                      {user.role === 'mechanic' ? (
                        editingAvailabilityId === user.user_id ? (
                          <select 
                            style={styles.inlineSelect}
                            value={user.availability || 'offline'}
                            onChange={(e) => handleAvailabilityChange(user, e.target.value as UserAvailability)}
                            onBlur={() => setEditingAvailabilityId(null)}
                            autoFocus
                          >
                            <option value="available">Available</option>
                            <option value="busy">Busy</option>
                            <option value="offline">Offline</option>
                          </select>
                        ) : (
                          <div onClick={() => setEditingAvailabilityId(user.user_id)} style={{ cursor: 'pointer', display: 'inline-block' }}>
                            <AvailabilityBadge status={user.availability} />
                          </div>
                        )
                      ) : (
                        <span style={{ ...styles.badge, backgroundColor: '#F3F4F6', color: '#64748B' }}>
                          Non-Mechanic
                        </span>
                      )}
                    </td>
                    <td style={styles.textCell}>{formatDate(user.created_at)}</td>
                    <td style={styles.td}>
                      <button 
                        onClick={() => openManage(user)}
                        style={styles.actionButton}
                      >
                        {/* <MoreVertical size={18} /> */} edit 
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Manage Modal */}
      {manageModalOpen && selectedUser && (
        <div style={styles.modalOverlay}>
          <div style={styles.modalContent} onClick={e => e.stopPropagation()}>
            <div style={styles.modalHeader}>
              <div style={styles.modalAvatarContainer}>
                <div style={styles.largeAvatar}>
                  {manageImagePreview ? (
                    <img src={manageImagePreview} alt="" style={styles.avatarImage} />
                  ) : (
                    `${selectedUser.firstname[0]}${selectedUser.lastname[0]}`
                  )}
                </div>
                <div>
                  <h3 style={styles.modalHeaderTitle}>{selectedUser.firstname} {selectedUser.lastname}</h3>
                  <p style={styles.modalHeaderSubtitle}>User ID: {selectedUser.user_id} • {selectedUser.role}</p>
                </div>
              </div>
              {/* <button 
                onClick={() => setManageModalOpen(false)}
                style={styles.closeButton}
              >
                <X size={24} />
              </button> */}
            </div>
            
            <div style={styles.modalBody}>
              <div style={styles.fieldContainer}>
                <label style={styles.modalFieldLabel}>Profile picture</label>
                <ImageCropDropzone
                  ref={manageCropRef}
                  label="Select image or drop here"
                  hint="Drag, crop, then save changes"
                  initialPreviewUrl={manageImagePreview}
                  onChange={({ file, previewUrl }) => {
                    setManageImageFile(file);
                    setManageImagePreview(previewUrl);
                  }}
                />
              </div>

              <div style={styles.modalGrid}>
                <div style={styles.fieldContainer}>
                  <label style={styles.modalFieldLabel}>First Name</label>
                  <input style={styles.modalInput} value={editForm.firstname} onChange={e => setEditForm({ ...editForm, firstname: e.target.value })} />
                </div>
                <div style={styles.fieldContainer}>
                  <label style={styles.modalFieldLabel}>Last Name</label>
                  <input style={styles.modalInput} value={editForm.lastname} onChange={e => setEditForm({ ...editForm, lastname: e.target.value })} />
                </div>
              </div>
              <div style={styles.fieldContainer}>
                <label style={styles.modalFieldLabel}>Email</label>
                <input style={styles.modalInput} value={editForm.email} onChange={e => setEditForm({ ...editForm, email: e.target.value })} />
              </div>
              <div style={styles.fieldContainer}>
                <label style={styles.modalFieldLabel}>Role</label>
                <select
                  style={styles.modalInput}
                  value={editForm.role}
                  onChange={e => setEditForm({ ...editForm, role: e.target.value as UserRole })}
                >
                  <option value="customer">Customer</option>
                  <option value="mechanic">Mechanic</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
              <div style={styles.fieldContainer}>
                <label style={styles.modalFieldLabel}>Phone</label>
                <input style={styles.modalInput} value={editForm.phone} onChange={e => setEditForm({ ...editForm, phone: e.target.value })} />
              </div>
              <div style={styles.fieldContainer}>
                <label style={styles.modalFieldLabel}>Address</label>
                <textarea style={styles.modalTextarea} value={editForm.address} onChange={e => setEditForm({ ...editForm, address: e.target.value })} />
              </div>

              {selectedUser.role === 'mechanic' && (
                <div style={styles.mechanicSection}>
                  <div style={styles.fieldContainer}>
                    <label style={styles.modalFieldLabel}>Specialty</label>
                    <input style={styles.modalInput} value={editForm.specialty} onChange={e => setEditForm({ ...editForm, specialty: e.target.value })} placeholder="e.g. Engine Repair" />
                  </div>
                  <div style={styles.fieldContainer}>
                    <label style={styles.modalFieldLabel}>Availability</label>
                    <select style={styles.modalInput} value={editForm.availability} onChange={e => setEditForm({ ...editForm, availability: e.target.value as UserAvailability })}>
                      <option value="available">Available</option>
                      <option value="busy">Busy</option>
                      <option value="offline">Offline</option>
                    </select>
                  </div>
                </div>
              )}
            </div>

            <div style={styles.modalFooter}>
              <button onClick={closeManage} style={styles.modalCancelButton}>Cancel</button>
              <button onClick={saveManagedUser} style={styles.modalSaveButton} disabled={savingUser}>
                {savingUser ? <Loading variant="button" size="sm" message="Saving..." /> : 'Save Changes'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add User Modal */}
      {showModal && (
        <div style={styles.modalOverlay}>
          <div style={styles.modalContent} onClick={e => e.stopPropagation()}>
            <div style={styles.modalHeader}>
              <h3 style={styles.modalTitle}>Add New User</h3>
              {/* <button 
                onClick={() => setShowModal(false)}
                style={styles.closeButton}
              >
                <X size={24} />
              </button> */}
            </div>
            
            <div style={styles.modalBody}>
              <div style={styles.modalGrid}>
                <div style={styles.fieldContainer}>
                  <label style={styles.modalFieldLabel}>First Name *</label>
                  <input style={styles.modalInput} value={formData.firstname} onChange={e => setFormData({ ...formData, firstname: e.target.value })} />
                </div>
                <div style={styles.fieldContainer}>
                  <label style={styles.modalFieldLabel}>Last Name *</label>
                  <input style={styles.modalInput} value={formData.lastname} onChange={e => setFormData({ ...formData, lastname: e.target.value })} />
                </div>
              </div>
              <div style={styles.fieldContainer}>
                <label style={styles.modalFieldLabel}>Email *</label>
                <input style={styles.modalInput} type="email" value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} />
              </div>
              <div style={styles.fieldContainer}>
                <label style={styles.modalFieldLabel}>Password *</label>
                <input style={styles.modalInput} type="password" value={formData.password} onChange={e => setFormData({ ...formData, password: e.target.value })} placeholder="Min 8 chars, 2+ numbers" />
                <p style={styles.helpText}>Must be at least 8 characters with 2+ numbers</p>
              </div>
              <div style={styles.fieldContainer}>
                <label style={styles.modalFieldLabel}>Confirm Password *</label>
                <input style={styles.modalInput} type="password" value={formData.confirmPassword} onChange={e => setFormData({ ...formData, confirmPassword: e.target.value })} />
              </div>
              <div style={styles.fieldContainer}>
                <label style={styles.modalFieldLabel}>Phone</label>
                <input style={styles.modalInput} value={formData.phone} onChange={e => setFormData({ ...formData, phone: e.target.value })} />
              </div>
              <div style={styles.fieldContainer}>
                <label style={styles.modalFieldLabel}>Role</label>
                <select style={styles.modalInput} value={formData.role} onChange={e => setFormData({ ...formData, role: e.target.value as UserRole })}>
                  <option value="customer">Customer</option>
                  <option value="mechanic">Mechanic</option>
                </select>
              </div>
              <div style={styles.fieldContainer}>
                <label style={styles.modalFieldLabel}>Address</label>
                <textarea style={styles.modalTextarea} value={formData.address} onChange={e => setFormData({ ...formData, address: e.target.value })} />
              </div>
            </div>

            <div style={styles.modalFooter}>
              <button onClick={() => setShowModal(false)} style={styles.modalCancelButton}>Cancel</button>
              <button onClick={handleCreate} style={styles.modalSaveButton}>Create User</button>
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
  pageContainer: {
    padding: '24px',
    backgroundColor: '#F8FAFC',
    minHeight: '100vh',
    fontFamily: 'Inter, system-ui, sans-serif',
  },
  errorContainer: {
    padding: '32px',
    color: '#EF4444',
    fontWeight: 700,
  },
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
    gap: '24px',
    marginBottom: '32px',
  },
  statCard: {
    backgroundColor: '#fff',
    padding: '24px',
    borderRadius: '16px',
    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
  },
  statIconContainer: {
    width: '56px',
    height: '56px',
    borderRadius: '16px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  statLabel: {
    fontSize: '14px',
    color: '#64748B',
    fontWeight: 600,
    margin: 0,
  },
  statValue: {
    fontSize: '24px',
    fontWeight: 900,
    color: '#1E293B',
    margin: 0,
  },
  filterBar: {
    backgroundColor: '#fff',
    padding: '24px',
    borderRadius: '16px',
    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
    border: '1px solid #F1F5F9',
    marginBottom: '32px',
  },
  filterContent: {
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'flex-end',
    gap: '24px',
  },
  filterLabel: {
    display: 'block',
    fontSize: '14px',
    fontWeight: 600,
    color: '#64748B',
    marginBottom: '8px',
  },
  searchContainer: {
    flex: 1,
    minWidth: '200px',
  },
  searchWrapper: {
    position: 'relative',
  },
  searchIcon: {
    position: 'absolute',
    left: '12px',
    top: '50%',
    transform: 'translateY(-50%)',
    color: '#94A3B8',
  },
  searchInput: {
    width: '100%',
    padding: '10px 10px 10px 40px',
    backgroundColor: '#F8FAFC',
    border: '1px solid #E2E8F2',
    borderRadius: '12px',
    outline: 'none',
    fontSize: '14px',
    boxSizing: 'border-box',
  },
  selectContainer: {
    width: '192px',
  },
  select: {
    width: '100%',
    padding: '10px 16px',
    backgroundColor: '#F8FAFC',
    border: '1px solid #E2E8F2',
    borderRadius: '12px',
    outline: 'none',
    fontSize: '14px',
    appearance: 'none',
    boxSizing: 'border-box',
  },
  inlineSelect: {
    padding: '4px 8px',
    borderRadius: '8px',
    border: '1.5px solid #E2E8F0',
    fontSize: '12px',
    fontWeight: 700,
    outline: 'none',
    backgroundColor: '#fff',
    cursor: 'pointer',
    fontFamily: 'inherit',
    color: '#334155',
  },
  filterButton: {
    padding: '10px 32px',
    backgroundColor: '#2563EB',
    color: '#fff',
    fontWeight: 700,
    border: 'none',
    borderRadius: '12px',
    cursor: 'pointer',
    boxShadow: '0 10px 15px -3px rgba(37, 99, 235, 0.3)',
  },
  sortButton: {
    padding: '10px 24px',
    backgroundColor: '#2563EB',
    color: '#fff',
    border: 'none',
    borderRadius: '12px',
    fontSize: '14px',
    fontWeight: 700,
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    boxShadow: '0 10px 15px -3px rgba(37, 99, 235, 0.3)',
    marginTop: 'auto',
  },
  popover: {
    position: 'absolute',
    top: 'calc(100% + 8px)',
    right: 0,
    width: '280px',
    backgroundColor: '#fff',
    borderRadius: '16px',
    boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)',
    border: '1px solid #F1F5F9',
    zIndex: 100,
    padding: '20px',
    animation: 'fadeIn 0.2s ease-out',
  },
  popoverHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '16px',
    paddingBottom: '12px',
    borderBottom: '1px solid #F1F5F9',
  },
  popoverTitle: {
    fontSize: '15px',
    fontWeight: 800,
    color: '#1E293B',
    margin: 0,
  },
  popoverBody: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  popoverFooter: {
    marginTop: '20px',
    display: 'flex',
    justifyContent: 'flex-end',
    paddingTop: '12px',
    borderTop: '1px solid #F1F5F9',
  },
  popoverApplyBtn: {
    padding: '8px 20px',
    backgroundColor: '#2563EB',
    color: '#fff',
    border: 'none',
    borderRadius: '10px',
    fontSize: '13px',
    fontWeight: 700,
    cursor: 'pointer',
    boxShadow: '0 4px 6px -1px rgba(37, 99, 235, 0.2)',
  },
  tableCard: {
    backgroundColor: '#fff',
    borderRadius: '16px',
    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
    border: '1px solid #F1F5F9',
    overflow: 'hidden',
  },
  tableHeaderSection: {
    padding: '24px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottom: '1px solid #F1F5F9',
  },
  tableTitle: {
    fontSize: '20px',
    fontWeight: 700,
    color: '#1E293B',
    margin: 0,
  },
  addUserButton: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '10px 24px',
    backgroundColor: '#2563EB',
    color: '#fff',
    fontWeight: 700,
    border: 'none',
    borderRadius: '12px',
    cursor: 'pointer',
    boxShadow: '0 10px 15px -3px rgba(37, 99, 235, 0.3)',
  },
  tableWrapper: {
    overflowX: 'auto',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    textAlign: 'left',
  },
  tableHeaderRow: {
    backgroundColor: 'rgba(248, 250, 252, 0.5)',
  },
  th: {
    padding: '16px 24px',
    fontSize: '13px',
    fontWeight: 600,
    color: '#64748B',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
    borderBottom: '1px solid #F1F5F9',
  },
  tableRow: {
    transition: 'background-color 0.2s',
    cursor: 'pointer',
  },
  td: {
    padding: '16px 24px',
    borderBottom: '1px solid #F8FAFC',
  },
  userInfo: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  },
  avatar: {
    width: '40px',
    height: '40px',
    borderRadius: '50%',
    backgroundColor: '#E2E8F0',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '14px',
    fontWeight: 700,
    color: '#64748B',
    overflow: 'hidden',
    border: '2px solid #fff',
    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
  },
  avatarImage: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
  },
  userName: {
    fontWeight: 700,
    color: '#334155',
  },
  textCell: {
    padding: '16px 24px',
    fontSize: '14px',
    color: '#64748B',
    borderBottom: '1px solid #F8FAFC',
  },
  badge: {
    padding: '4px 12px',
    borderRadius: '9999px',
    fontSize: '12px',
    fontWeight: 700,
    display: 'inline-block',
  },
  actionButton: {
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
  emptyCell: {
    padding: '48px 24px',
    textAlign: 'center',
    color: '#94A3B8',
  },
  modalOverlay: {
    position: 'fixed',
    inset: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    backdropFilter: 'blur(4px)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1100,
    padding: '16px',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: '24px',
    width: '100%',
    maxWidth: '512px',
    boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
    overflow: 'hidden',
  },
  modalHeader: {
    padding: '24px',
    borderBottom: '1px solid #F1F5F9',
    backgroundColor: 'rgba(248, 250, 252, 0.5)',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  closeButton: {
    backgroundColor: 'transparent',
    border: 'none',
    color: '#94A3B8',
    cursor: 'pointer',
    padding: '4px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: '8px',
    transition: 'background-color 0.2s, color 0.2s',
  },
  modalAvatarContainer: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
  },
  largeAvatar: {
    width: '48px',
    height: '48px',
    borderRadius: '50%',
    backgroundColor: '#DBEAFE',
    color: '#1E40AF',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 700,
    fontSize: '18px',
    overflow: 'hidden',
  },
  profileImageDropZone: {
    border: '1.5px dashed #E2E8F2',
    borderRadius: '14px',
    padding: '12px',
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    cursor: 'pointer',
    transition: 'all 0.2s',
  },
  profileImagePreview: {
    width: '52px',
    height: '52px',
    borderRadius: '50%',
    backgroundColor: '#DBEAFE',
    color: '#1E40AF',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 700,
    fontSize: '16px',
    overflow: 'hidden',
    flexShrink: 0,
  },
  profileImageTitle: {
    fontSize: '13px',
    fontWeight: 700,
    color: '#1E293B',
  },
  profileImageHint: {
    fontSize: '12px',
    color: '#94A3B8',
    marginTop: '2px',
  },
  cropPanel: {
    border: '1px solid #E5E7EB',
    borderRadius: '16px',
    padding: '14px',
    backgroundColor: '#FFFFFF',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '12px',
  },
  cropFrame: {
    width: '176px',
    height: '176px',
    borderRadius: '50%',
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: '#EEF2FF',
    boxShadow: 'inset 0 0 0 2px rgba(37, 99, 235, 0.22), 0 12px 26px rgba(15, 23, 42, 0.12)',
    touchAction: 'none',
    cursor: 'grab',
    flexShrink: 0,
  },
  cropImg: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    maxWidth: 'none',
    userSelect: 'none',
    pointerEvents: 'none',
  },
  cropZoomWrap: {
    width: '100%',
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  cropZoomLabel: {
    fontSize: '12px',
    fontWeight: 700,
    color: '#64748B',
    textTransform: 'uppercase',
    textAlign: 'center',
  },
  cropActions: {
    display: 'flex',
    gap: '8px',
    width: '100%',
  },
  cropActionButton: {
    flex: 1,
    padding: '8px 12px',
    borderRadius: '10px',
    border: '1px solid #E5E7EB',
    backgroundColor: '#FFFFFF',
    color: '#374151',
    fontSize: '12px',
    fontWeight: 700,
    cursor: 'pointer',
  },
  modalHeaderTitle: {
    fontWeight: 700,
    fontSize: '18px',
    color: '#1E293B',
    margin: 0,
  },
  modalHeaderSubtitle: {
    fontSize: '12px',
    color: '#64748B',
    textTransform: 'uppercase',
    fontWeight: 700,
    letterSpacing: '0.5px',
    margin: 0,
  },
  modalTitle: {
    fontWeight: 700,
    fontSize: '20px',
    color: '#1E293B',
    margin: 0,
  },
  modalBody: {
    padding: '24px',
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
    maxHeight: '70vh',
    overflowY: 'auto',
  },
  modalGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '16px',
  },
  modalFieldLabel: {
    fontSize: '12px',
    fontWeight: 700,
    color: '#64748B',
    textTransform: 'uppercase',
    marginBottom: '4px',
  },
  modalInput: {
    width: '100%',
    padding: '10px 16px',
    backgroundColor: '#F8FAFC',
    border: '1px solid #E2E8F2',
    borderRadius: '12px',
    outline: 'none',
    fontSize: '14px',
    boxSizing: 'border-box',
  },
  modalTextarea: {
    width: '100%',
    padding: '10px 16px',
    backgroundColor: '#F8FAFC',
    border: '1px solid #E2E8F2',
    borderRadius: '12px',
    outline: 'none',
    fontSize: '14px',
    minHeight: '80px',
    boxSizing: 'border-box',
    resize: 'vertical',
  },
  mechanicSection: {
    paddingTop: '16px',
    borderTop: '1px solid #F1F5F9',
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  modalFooter: {
    padding: '24px',
    backgroundColor: '#F8FAFC',
    borderTop: '1px solid #F1F5F9',
    display: 'flex',
    justifyContent: 'flex-end',
    gap: '12px',
  },
  modalCancelButton: {
    padding: '10px 24px',
    color: '#475569',
    fontWeight: 700,
    backgroundColor: 'transparent',
    border: 'none',
    borderRadius: '12px',
    cursor: 'pointer',
  },
  modalSaveButton: {
    padding: '10px 32px',
    backgroundColor: '#2563EB',
    color: '#fff',
    fontWeight: 700,
    border: 'none',
    borderRadius: '12px',
    cursor: 'pointer',
    boxShadow: '0 10px 15px -3px rgba(37, 99, 235, 0.3)',
  },
  fieldContainer: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
  },
  helpText: {
    fontSize: '11px',
    color: '#94A3B8',
    margin: '2px 0 0 0',
    fontStyle: 'italic',
  },
};

export default ViewUsers;

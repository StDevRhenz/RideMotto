import React, { useEffect, useState, useMemo } from 'react';
import { 
  ClipboardList, 
  Users, 
  CircleDollarSign, 
  Bell,
  Eye,
  X,
  Calendar,
  Clock,
  User as UserIcon,
  Wrench,
  Package
} from 'lucide-react';
import { getAllUserAccv2 } from '../services/userService';
import { getAllAppointments } from '../services/appointmentService';

/* ─────────────────────────────────────────────
   StatCard Component
───────────────────────────────────────────── */
interface StatCardProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  iconBg: string;
  iconColor: string;
}

const StatCard: React.FC<StatCardProps> = ({ title, value, icon, iconBg, iconColor }) => {
  return (
    <div style={styles.statCard}>
      <div style={styles.statCardHeader}>
        <div style={{ 
          ...styles.iconContainer,
          backgroundColor: iconBg, 
          color: iconColor, 
        }}>
          {icon}
        </div>
      </div>
      <div>
        <div style={styles.statTitle}>{title}</div>
        <div style={styles.statValue}>{value}</div>
      </div>
    </div>
  );
};

/* ─────────────────────────────────────────────
   Main Component
───────────────────────────────────────────── */
const ViewDashboard: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [mechanicCount, setMechanicCount] = useState(0);
  const [appointments, setAppointments] = useState<any[]>([]);
  const [stats, setStats] = useState({
    totalBookings: 0,
    totalRevenue: 0,
    pendingRequests: 0,
  });

  // Modal State
  const [selectedBooking, setSelectedBooking] = useState<any | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const fetchData = async (isBackground = false) => {
    try {
      if (!isBackground) setLoading(true);
      const [usersResponse, appointmentsResponse] = await Promise.all([
        getAllUserAccv2(),
        getAllAppointments(),
      ]);

      // 1. Mechanic Count
      const mechanics = usersResponse.data.filter((user: any) => user.role === 'mechanic').length;
      setMechanicCount(mechanics);

      // 2. Appointments Data
      const apps = Array.isArray(appointmentsResponse?.appointment) 
        ? appointmentsResponse.appointment 
        : [];
      
      setAppointments(apps);

      // 3. Calculate Stats
      const totalBookings = apps.length;
      const pendingRequests = apps.filter((a: any) => a.status?.toLowerCase() === 'pending').length;
      const totalRevenue = apps
        .filter((a: any) => a.status?.toLowerCase() === 'completed')
        .reduce((sum: number, a: any) => sum + (parseFloat(a.total_price) || 0), 0);

      setStats({
        totalBookings,
        totalRevenue,
        pendingRequests
      });

    } catch (error) {
      console.error("Dashboard Fetch Error:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    const intervalId = setInterval(() => fetchData(true), 10000);
    return () => clearInterval(intervalId);
  }, []);

  const getStatusStyle = (status: string) => {
    const s = status.toLowerCase();
    switch (s) {
      case 'pending': return { bg: '#FEF3C7', color: '#92400E' };
      case 'approved':
      case 'confirmed': return { bg: '#DBEAFE', color: '#1E40AF' };
      case 'in progress':
      case 'ongoing': return { bg: '#F3E8FF', color: '#6B21A8' };
      case 'completed': return { bg: '#D1FAE5', color: '#065F46' };
      case 'cancelled': return { bg: '#FEE2E2', color: '#991B1B' };
      default: return { bg: '#F3F4F6', color: '#374151' };
    }
  };

  const recentBookings = useMemo(() => {
    return [...appointments]
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
      .slice(0, 5);
  }, [appointments]);

  const openDetails = (booking: any) => {
    setSelectedBooking(booking);
    setIsModalOpen(true);
  };

  const closeDetails = () => {
    setIsModalOpen(false);
    setSelectedBooking(null);
  };

  return (
    <div style={styles.container}>
      {/* Stat Cards */}
      <div style={styles.statsGrid}>
        <StatCard 
          title="Total Bookings" 
          value={loading ? "..." : stats.totalBookings} 
          icon={<ClipboardList size={24} />} 
          iconBg="#EFF6FF" 
          iconColor="#3B82F6" 
        />
        <StatCard 
          title="Active Mechanics" 
          value={loading ? "..." : mechanicCount} 
          icon={<Users size={24} />} 
          iconBg="#FFF7ED" 
          iconColor="#F97316" 
        />
        <StatCard 
          title="Total Revenue" 
          value={loading ? "..." : `₱${stats.totalRevenue.toLocaleString()}`} 
          icon={<CircleDollarSign size={24} />} 
          iconBg="#F0FDF4" 
          iconColor="#22C55E" 
        />
        <StatCard 
          title="Pending Requests" 
          value={loading ? "..." : stats.pendingRequests} 
          icon={<Bell size={24} />} 
          iconBg="#FEF2F2" 
          iconColor="#EF4444" 
        />
      </div>

      {/* Recent Bookings Table */}
      <div style={styles.tableCard}>
        <div style={styles.tableHeaderSection}>
          <h3 style={styles.tableTitle}>Recent Bookings</h3>
          <button style={styles.refreshButton} onClick={() => fetchData()} disabled={loading}>
            {loading ? "Refreshing..." : "Refresh Data"}
          </button>
        </div>
        
        <div style={styles.tableWrapper}>
          <table style={styles.table}>
            <thead>
              <tr style={styles.tableHeaderRow}>
                <th style={styles.tableHeader}>ID</th>
                <th style={styles.tableHeader}>Customer</th>
                <th style={styles.tableHeader}>Service</th>
                <th style={styles.tableHeader}>Amount</th>
                <th style={styles.tableHeader}>Status</th>
                <th style={styles.tableHeader}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading && appointments.length === 0 ? (
                <tr><td colSpan={6} style={styles.loadingCell}>Fetching recent data...</td></tr>
              ) : recentBookings.length === 0 ? (
                <tr><td colSpan={6} style={styles.loadingCell}>No bookings found.</td></tr>
              ) : (
                recentBookings.map((booking) => {
                  const statusStyle = getStatusStyle(booking.status);
                  return (
                    <tr key={booking.appointment_id} style={styles.tableRow}>
                      <td style={styles.idCell}>#{booking.appointment_id}</td>
                      <td style={styles.textCell}>
                        {booking.customer_firstname || booking.firstname} {booking.customer_lastname || booking.lastname}
                      </td>
                      <td style={styles.textCell}>
                        {booking.services && booking.services.length > 0 
                          ? booking.services.map((s: any) => s.service_name).join(', ')
                          : booking.service_name || "Repair/Maintenance"}
                      </td>
                      <td style={styles.amountCell}>₱{parseFloat(booking.total_price || 0).toLocaleString()}</td>
                      <td style={styles.cell}>
                        <span style={{
                          ...styles.statusBadge,
                          backgroundColor: statusStyle.bg,
                          color: statusStyle.color,
                        }}>
                          {booking.status}
                        </span>
                      </td>
                      <td style={styles.cell}>
                        <div style={styles.actionGroup}>
                          <button style={styles.viewBtn} onClick={() => openDetails(booking)}>
                            view
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Booking Details Modal */}
      {isModalOpen && selectedBooking && (
        <div style={styles.modalOverlay} onClick={closeDetails}>
          <div style={styles.modalContent} onClick={e => e.stopPropagation()}>
            <div style={styles.modalHeader}>
              <h3 style={styles.modalTitle}>Booking Details</h3>
              <button onClick={closeDetails} style={styles.closeBtn}>
                <X size={20} />
              </button>
            </div>

            <div style={styles.modalBody}>
              {/* Customer Info */}
              <div style={styles.detailSection}>
                <label style={styles.detailLabel}>Customer Name</label>
                <div style={styles.detailValueContainer}>
                  <UserIcon size={16} style={styles.detailIcon} />
                  <span style={styles.detailValue}>
                    {selectedBooking.customer_firstname || selectedBooking.firstname} {selectedBooking.customer_lastname || selectedBooking.lastname}
                  </span>
                </div>
              </div>

              {/* Service Info */}
              <div style={styles.detailSection}>
                <label style={styles.detailLabel}>Services Picked</label>
                <div style={styles.servicesList}>
                  {selectedBooking.services && selectedBooking.services.length > 0 ? (
                    selectedBooking.services.map((s: any, idx: number) => (
                      <div key={idx} style={styles.detailValueContainer}>
                        <Package size={16} style={styles.detailIcon} />
                        <span style={styles.detailValue}>{s.service_name} (₱{parseFloat(s.price).toLocaleString()})</span>
                      </div>
                    ))
                  ) : (
                    <div style={styles.detailValueContainer}>
                      <Package size={16} style={styles.detailIcon} />
                      <span style={styles.detailValue}>{selectedBooking.service_name || "General Service"}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Mechanic Info */}
              <div style={styles.detailSection}>
                <label style={styles.detailLabel}>Mechanic Assigned</label>
                <div style={styles.detailValueContainer}>
                  <Wrench size={16} style={styles.detailIcon} />
                  <span style={styles.detailValue}>
                    {selectedBooking.mechanic_firstname 
                      ? `${selectedBooking.mechanic_firstname} ${selectedBooking.mechanic_lastname}` 
                      : "No Mechanic Assigned"}
                  </span>
                </div>
              </div>

              {/* Date & Time */}
              <div style={styles.modalGrid}>
                <div style={styles.detailSection}>
                  <label style={styles.detailLabel}>Schedule Date</label>
                  <div style={styles.detailValueContainer}>
                    <Calendar size={16} style={styles.detailIcon} />
                    <span style={styles.detailValue}>{new Date(selectedBooking.schedule_date).toLocaleDateString()}</span>
                  </div>
                </div>
                <div style={styles.detailSection}>
                  <label style={styles.detailLabel}>Schedule Time</label>
                  <div style={styles.detailValueContainer}>
                    <Clock size={16} style={styles.detailIcon} />
                    <span style={styles.detailValue}>{selectedBooking.schedule_time}</span>
                  </div>
                </div>
              </div>

              {/* Total Price */}
              <div style={{ ...styles.detailSection, marginTop: '8px' }}>
                <label style={styles.detailLabel}>Total Amount</label>
                <div style={{ ...styles.detailValueContainer, backgroundColor: '#EFF6FF', borderColor: '#DBEAFE' }}>
                  <CircleDollarSign size={16} style={{ color: '#2563EB', marginRight: '8px' }} />
                  <span style={{ ...styles.detailValue, color: '#1E40AF', fontWeight: 700 }}>
                    ₱{parseFloat(selectedBooking.total_price).toLocaleString()}
                  </span>
                </div>
              </div>
            </div>

            <div style={styles.modalFooter}>
              <button onClick={closeDetails} style={styles.modalCloseBtn}>
                Close Details
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    gap: '24px',
    padding: '24px',
    backgroundColor: '#F8FAFC',
    minHeight: '100vh',
  },
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
    gap: '24px',
  },
  statCard: {
    backgroundColor: '#fff',
    padding: '24px',
    borderRadius: '16px',
    boxShadow: '0 4px 20px rgba(0, 0, 0, 0.05)',
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
    flex: 1,
    minWidth: '240px',
  },
  statCardHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  iconContainer: {
    padding: '10px',
    borderRadius: '10px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  trendBadge: {
    padding: '4px 8px',
    borderRadius: '20px',
    fontSize: '12px',
    fontWeight: 600,
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
  },
  statTitle: {
    fontSize: '14px',
    color: '#6B7280',
    marginBottom: '4px',
  },
  statValue: {
    fontSize: '28px',
    fontWeight: 700,
    color: '#111827',
  },
  tableCard: {
    backgroundColor: '#fff',
    borderRadius: '16px',
    boxShadow: '0 4px 20px rgba(0, 0, 0, 0.05)',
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
    fontSize: '18px',
    fontWeight: 700,
    color: '#111827',
    margin: 0,
  },
  refreshButton: {
    padding: '8px 16px',
    backgroundColor: '#F1F5F9',
    color: '#475569',
    border: 'none',
    borderRadius: '8px',
    fontSize: '13px',
    fontWeight: 600,
    cursor: 'pointer',
  },
  tableWrapper: {
    overflowX: 'auto',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
  },
  tableHeaderRow: {
    backgroundColor: '#F8FAFC',
    borderBottom: '1px solid #F3F4F6',
  },
  tableHeader: {
    textAlign: 'left',
    padding: '16px',
    color: '#6B7280',
    fontSize: '14px',
    fontWeight: 500,
  },
  tableRow: {
    borderBottom: '1px solid #F3F4F6',
    transition: 'background-color 0.2s',
  },
  cell: {
    padding: '16px',
  },
  loadingCell: {
    padding: '48px',
    textAlign: 'center',
    color: '#94A3B8',
  },
  idCell: {
    padding: '16px',
    fontSize: '14px',
    fontWeight: 700,
    color: '#111827',
  },
  textCell: {
    padding: '16px',
    fontSize: '14px',
    color: '#64748B',
  },
  amountCell: {
    padding: '16px',
    fontSize: '14px',
    fontWeight: 600,
    color: '#111827',
  },
  statusBadge: {
    padding: '4px 12px',
    borderRadius: '20px',
    fontSize: '12px',
    fontWeight: 600,
    textTransform: 'capitalize',
  },
  actionGroup: {
    display: 'flex',
    alignItems: 'center',
    padding: '0 16px',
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

  /* Modal Styles */
  modalOverlay: {
    position: 'fixed',
    inset: 0,
    backgroundColor: 'rgba(0,0,0,0.4)',
    backdropFilter: 'blur(4px)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
    padding: '20px',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: '24px',
    width: '100%',
    maxWidth: '500px',
    boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
    overflow: 'hidden',
  },
  modalHeader: {
    padding: '24px',
    borderBottom: '1px solid #F1F5F9',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: 'rgba(248, 250, 252, 0.5)',
  },
  modalTitle: {
    margin: 0,
    fontSize: '20px',
    fontWeight: 700,
    color: '#1E293B',
  },
  closeBtn: {
    backgroundColor: 'transparent',
    border: 'none',
    cursor: 'pointer',
    color: '#94A3B8',
  },
  modalBody: {
    padding: '24px',
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
    maxHeight: '70vh',
    overflowY: 'auto',
  },
  detailSection: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
  },
  detailLabel: {
    fontSize: '12px',
    fontWeight: 700,
    color: '#64748B',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
  },
  detailValueContainer: {
    display: 'flex',
    alignItems: 'center',
    padding: '10px 16px',
    backgroundColor: '#F8FAFC',
    border: '1px solid #E2E8F2',
    borderRadius: '12px',
  },
  detailIcon: {
    color: '#94A3B8',
    marginRight: '12px',
  },
  detailValue: {
    fontSize: '14px',
    color: '#334155',
    fontWeight: 500,
  },
  servicesList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  modalGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '16px',
  },
  modalFooter: {
    padding: '24px',
    backgroundColor: '#F8FAFC',
    borderTop: '1px solid #F1F5F9',
    display: 'flex',
    justifyContent: 'center',
  },
  modalCloseBtn: {
    padding: '12px 48px',
    backgroundColor: '#2563EB',
    color: '#fff',
    fontWeight: 700,
    border: 'none',
    borderRadius: '12px',
    cursor: 'pointer',
    boxShadow: '0 10px 15px -3px rgba(37, 99, 235, 0.3)',
    transition: 'transform 0.2s',
  }
};

export default ViewDashboard;
import React, { useEffect, useState } from 'react';

import { 
  ClipboardList, 
  Users, 
  CircleDollarSign, 
  Bell,
  Check,
  X,
  Eye
} from 'lucide-react';

import { getAllUserAccv2 } from '@/services/userService'; //getUserInformation
import { getAllAppointments } from '@/services/appointmentService';

interface StatCardProps {
  title: string;
  value: string | number;
  trend: string;
  trendType: 'up' | 'down'
  icon: React.ReactNode;
  iconBg: string;
  iconColor: string;
}

const StatCard: React.FC<StatCardProps> = ({ title, value, trend, trendType, icon, iconBg, iconColor }) => {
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
        <div style={{ 
          ...styles.trendBadge,
          backgroundColor: trendType === 'up' ? '#E6F4EA' : '#FCE8E6', 
          color: trendType === 'up' ? '#1E8E3E' : '#D93025',
        }}>
          {trendType === 'up' ? '+' : ''}{trend}
        </div>
      </div>
      <div>
        <div style={styles.statTitle}>{title}</div>
        <div style={styles.statValue}>{value}</div>
      </div>
    </div>
  );
};

const ViewDashboard: React.FC = () => {
  const recentBookings = [
    { id: 'FR001', customer: 'Customer 1', service: 'Scooter Promo', amount: 'P700', status: 'Pending' },
    { id: 'FR002', customer: 'Customer 2', service: 'CVT Promo Service', amount: 'P180', status: 'Approved' },
    { id: 'FR003', customer: 'Customer 3', service: 'Underbone Promo', amount: 'P400', status: 'In Progress' },
    { id: 'FR004', customer: 'Customer 4', service: 'ADV & PCX', amount: 'P800', status: 'Completed' },
  ];

  const getStatusStyle = (status: string) => {
    switch (status) {
      case 'Pending':
        return { bg: '#FEF3C7', color: '#92400E' };
      case 'Approved':
        return { bg: '#DBEAFE', color: '#1E40AF' };
      case 'In Progress':
        return { bg: '#F3E8FF', color: '#6B21A8' };
      case 'Completed':
        return { bg: '#D1FAE5', color: '#065F46' };
      default:
        return { bg: '#F3F4F6', color: '#374151' };
    }
  };

  // TESTING SANA IADD NILA AKO SA MFACEBOOK PRE

  const [mechanic, setMechanic] = useState(0);
  const [totalBookings, setTotalBookings] = useState(0);

  const getReq = async () => {
    try {
      const [usersResponse, appointmentsResponse] = await Promise.all([
        getAllUserAccv2(),
        getAllAppointments(),
      ]);

      const mechanicCount = usersResponse.data.filter((user) => user.role === 'mechanic').length;
      setMechanic(mechanicCount);

      const bookingsCount = Array.isArray(appointmentsResponse?.appointment) 
        ? appointmentsResponse.appointment.length 
        : 0;
      setTotalBookings(bookingsCount);

    } catch (error) {
      console.error("There's no data", error);
      setMechanic(0);
      setTotalBookings(0);
    }
  };

  // useEffect(() => {
  //   void getReq();
  // }, []);

  return (
    <div style={styles.container}>
      <button style={{backgroundColor: 'green', color: 'red', fontFamily: "system-ui, sans-serif",}}  onClick={getReq}>Click me lalabas ung Total bookings and Mechanic</button>
      {/* Stat Cards FUCKUOUOI KA PRE LUMALABAS TOTOO MONG UGALI jajja gago huhu tanginamo Jannel 0 */}
      <div style={styles.statsGrid}>
        <StatCard 
          title="Total Bookings" 
          value={totalBookings} 
          trend="14%" 
          trendType="up" 
          icon={<ClipboardList size={24} />} 
          iconBg="#EFF6FF" 
          iconColor="#3B82F6" 
        />
        <StatCard 
          title="Active Mechanics" 
          value={mechanic}
          trend="3" 
          trendType="up" 
          icon={<Users size={24} />} 
          iconBg="#FFF7ED" 
          iconColor="#F97316" 
        />
        <StatCard 
          title="Total Revenue" 
          value="P548,670" 
          trend="15%" 
          trendType="up" 
          icon={<CircleDollarSign size={24} />} 
          iconBg="#F0FDF4" 
          iconColor="#22C55E" 
        />
        <StatCard 
          title="Pending Requests" 
          value="4" 
          trend="3" 
          trendType="down" 
          icon={<Bell size={24} />} 
          iconBg="#FEF2F2" 
          iconColor="#EF4444" 
        />
      </div>

      {/* Recent Bookings Table */}
      <div style={styles.tableCard}>
        <h3 style={styles.tableTitle}>Recent Bookings</h3>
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
            {recentBookings.map((booking) => {
              const statusStyle = getStatusStyle(booking.status);
              return (
                <tr key={booking.id} style={styles.tableRow}>
                  <td style={styles.idCell}>{booking.id}</td>
                  <td style={styles.textCell}>{booking.customer}</td>
                  <td style={styles.textCell}>{booking.service}</td>
                  <td style={styles.amountCell}>{booking.amount}</td>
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
                      {booking.status === 'Pending' && (
                        <>
                          <Check size={18} style={{ color: '#22C55E', cursor: 'pointer', marginRight: '8px' }} />
                          <X size={18} style={{ color: '#EF4444', cursor: 'pointer', marginRight: '8px' }} />
                        </>
                      )}
                      <Eye size={18} style={{ color: '#6B7280', cursor: 'pointer' }} />
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    gap: '24px',
  },
  statsGrid: {
    display: 'flex',
    gap: '20px',
    flexWrap: 'wrap',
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
    padding: '24px',
    boxShadow: '0 4px 20px rgba(0, 0, 0, 0.05)',
  },
  tableTitle: {
    fontSize: '18px',
    fontWeight: 700,
    color: '#111827',
    marginBottom: '20px',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
  },
  tableHeaderRow: {
    borderBottom: '1px solid #F3F4F6',
  },
  tableHeader: {
    textAlign: 'left',
    padding: '12px 16px',
    color: '#6B7280',
    fontSize: '14px',
    fontWeight: 500,
  },
  tableRow: {
    borderBottom: '1px solid #F3F4F6',
  },
  cell: {
    padding: '16px',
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
    color: '#6B7280',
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
  },
  actionGroup: {
    display: 'flex',
    alignItems: 'center',
    padding: '16px',
  },
};

export default ViewDashboard;

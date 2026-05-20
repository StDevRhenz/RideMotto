import React, { useEffect, useState, useMemo, useCallback, useRef } from 'react';
import toast from 'react-hot-toast';
import { 
  ClipboardList, 
  Users, 
  CircleDollarSign, 
  Bell,
  X,
  Calendar,
  Clock,
  User as UserIcon,
  Wrench,
  Package,
  TrendingUp,
  Download,
  ChevronDown
} from 'lucide-react';
import * as XLSX from 'xlsx';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import { getAllUserAccv2 } from '../services/userService';
import { getAllAppointments } from '../services/appointmentService';
import { getRecentRescues } from '../services/trackingService';
import type { Appointment, AppointmentService } from '@/types/appointment.type';
import type { User } from '@/types/user.types';
import type { RecentRescueItem } from '@/services/trackingService';
import DataPoller from '@/components/DataPoller';
import { getImageUrl } from '@/utils/Helpers';
import Default from '@/assets/default.jpg';
import Loading from '@/components/Loading';

// Register ChartJS
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

type DashboardAppointment = Omit<Appointment, 'services' | 'total_price' | 'service_price'> & {
  services?: AppointmentService[];
  total_price?: number | string | null;
  service_price?: number | string | null;
  firstname?: string | null;
  lastname?: string | null;
  service_name?: string | null;
};

type AppointmentsApiResponse = {
  appointment?: DashboardAppointment[];
};

type RevenueExportRow = {
  Type: string;
  Date: string;
  Customer: string;
  Details: string;
  Amount: number;
  Status: string;
};

const toNumber = (value: number | string | null | undefined): number => {
  if (value === null || value === undefined || value === '') return 0;
  const parsed = typeof value === 'number' ? value : Number.parseFloat(value);
  return Number.isFinite(parsed) ? parsed : 0;
};

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const getServiceNames = (services?: AppointmentService[]) =>
  services?.map((service) => service.service_name).filter(Boolean).join(', ') ?? '';

const getDateValue = (...values: Array<string | null | undefined>): string | number =>
  values.find((value) => Boolean(value)) ?? 0;

/* ─────────────────────────────────────────────
   Helpers
───────────────────────────────────────────── */
function getFullName(firstname: string | null | undefined, lastname: string | null | undefined, fallback: string) {
  if (firstname && lastname) return `${firstname} ${lastname}`;
  if (firstname) return firstname;
  if (lastname) return lastname;
  return fallback;
}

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
  const [appointments, setAppointments] = useState<DashboardAppointment[]>([]);
  const [rescues, setRescues] = useState<RecentRescueItem[]>([]);
  const [usersById, setUsersById] = useState<Record<number, User>>({});
  const [stats, setStats] = useState({
    totalBookings: 0,
    monthlyRevenue: 0,
    lastMonthRevenue: 0,
    pendingRequests: 0,
    currentWeekly: [0, 0, 0, 0],
    pastWeekly: [0, 0, 0, 0],
    yearlyBookings: Array(12).fill(0),
    yearlyRevenue: Array(12).fill(0),
  });

  // Modal State
  const [selectedBooking, setSelectedBooking] = useState<DashboardAppointment | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isExportPopoverOpen, setIsExportPopoverOpen] = useState(false);
  const [hoveredRange, setHoveredRange] = useState<string | null>(null);
  const exportPopoverRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (exportPopoverRef.current && !exportPopoverRef.current.contains(event.target as Node)) {
        setIsExportPopoverOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const fetchData = useCallback(async (isBackground = false) => {
    try {
      if (!isBackground) setLoading(true);
      const [usersResponse, appointmentsResponse, rescuesData] = await Promise.all([
        getAllUserAccv2(),
        getAllAppointments(),
        getRecentRescues(200) // Increase limit for stats
      ]);

      // 1. Mechanic Count
      const allUsers = usersResponse.data || [];
      const mechanics = allUsers.filter((user) => user.role === 'mechanic').length;
      setMechanicCount(mechanics);

      // 1.5 Build usersById map
      const usersMap = allUsers.reduce<Record<number, User>>((acc, user) => {
        acc[user.user_id] = user;
        return acc;
      }, {});
      setUsersById(usersMap);

      // 2. Data
      const appointmentsData = appointmentsResponse as AppointmentsApiResponse;
      const apps = Array.isArray(appointmentsData?.appointment) 
        ? appointmentsData.appointment 
        : [];
      
      const resData = Array.isArray(rescuesData) ? rescuesData : [];
      
      setAppointments(apps);
      setRescues(resData);

      // 3. Calculate Stats
      const now = new Date();
      const currentMonth = now.getMonth();
      const currentYear = now.getFullYear();

      const lastMonth = currentMonth === 0 ? 11 : currentMonth - 1;
      const lastMonthYear = currentMonth === 0 ? currentYear - 1 : currentYear;

      const currentWeekly = [0, 0, 0, 0];
      const pastWeekly = [0, 0, 0, 0];
      const yearlyBookings = Array(12).fill(0);
      const yearlyRevenue = Array(12).fill(0);
      let pendingRequests = 0;
      let totalBookingsThisMonth = 0;

      // 3.1 Appointments Stats
      apps.forEach((a) => {
        if (a.status?.toLowerCase() === 'pending') pendingRequests++;
        
        const appDate = new Date(getDateValue(a.schedule_date, a.created_at));
        const day = appDate.getDate();
        const month = appDate.getMonth();
        const year = appDate.getFullYear();

        if (year === currentYear) {
          yearlyBookings[month]++;
        }

        if (month === currentMonth && year === currentYear) {
          totalBookingsThisMonth++;
        }

        // Revenue tracking: Must be COMPLETED AND PAID
        const isCompleted = a.status?.toLowerCase() === 'completed';
        const isPaid = a.payment_status?.toLowerCase() === 'paid';

        if (!isCompleted || !isPaid) return;

        const price = toNumber(a.total_price);
        
        if (year === currentYear) {
          yearlyRevenue[month] += price;
        }

        const weekIndex = Math.min(Math.floor((day - 1) / 7), 3);

        if (month === currentMonth && year === currentYear) {
          currentWeekly[weekIndex] += price;
        } else if (month === lastMonth && year === lastMonthYear) {
          pastWeekly[weekIndex] += price;
        }
      });

      // 3.2 Rescue Stats (Completed & Paid)
      resData.forEach((r) => {
        const rDate = new Date(r.created_at);
        const day = rDate.getDate();
        const month = rDate.getMonth();
        const year = rDate.getFullYear();

        if (year === currentYear) {
          yearlyBookings[month]++;
        }

        if (month === currentMonth && year === currentYear) {
          // Rescue counts as booking
          totalBookingsThisMonth++;
        }

        if (r.status?.toLowerCase() === 'completed') {
          const rescueFee = toNumber(r.rescue_fee);
          const serviceFee = toNumber(r.service_fee);
          const price = rescueFee + serviceFee;

          if (year === currentYear) {
            yearlyRevenue[month] += price;
          }

          const weekIndex = Math.min(Math.floor((day - 1) / 7), 3);

          if (month === currentMonth && year === currentYear) {
            currentWeekly[weekIndex] += price;
          } else if (month === lastMonth && year === lastMonthYear) {
            pastWeekly[weekIndex] += price;
          }
        }
      });

      setStats({
        totalBookings: totalBookingsThisMonth,
        monthlyRevenue: currentWeekly.reduce((a, b) => a + b, 0),
        lastMonthRevenue: pastWeekly.reduce((a, b) => a + b, 0),
        pendingRequests,
        currentWeekly,
        pastWeekly,
        yearlyBookings,
        yearlyRevenue
      });

    } catch (error) {
      console.error("Dashboard Fetch Error:", error);
      toast.error("Failed to load dashboard data. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchBackground = useCallback(() => fetchData(true), [fetchData]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const getStatusStyle = (status?: string | null) => {
    const s = (status || '').toLowerCase();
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
      .sort((a, b) => new Date(b.created_at || b.schedule_date || 0).getTime() - new Date(a.created_at || a.schedule_date || 0).getTime())
      .slice(0, 5);
  }, [appointments]);

  const recentRescuesTableData = useMemo(() => {
    return [...rescues]
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
      .slice(0, 5);
  }, [rescues]);

  const openDetails = (booking: DashboardAppointment) => {
    setSelectedBooking(booking);
    setIsModalOpen(true);
  };

  const closeDetails = () => {
    setIsModalOpen(false);
    setSelectedBooking(null);
  };

  const handleExportRevenue = (range: 'current' | 'last' | 'year') => {
    try {
      const now = new Date();
      let filteredApps: DashboardAppointment[] = [];
      let filteredRescues: RecentRescueItem[] = [];
      let filename = '';
      let rangeLabel = '';

      const currentMonth = now.getMonth();
      const currentYear = now.getFullYear();

      if (range === 'current') {
        rangeLabel = now.toLocaleString('default', { month: 'long' });
        filteredApps = appointments.filter((a) => {
          const appDate = new Date(getDateValue(a.schedule_date, a.created_at));
          return a.status?.toLowerCase() === 'completed' && a.payment_status?.toLowerCase() === 'paid' &&
                 appDate.getMonth() === currentMonth && appDate.getFullYear() === currentYear;
        });
        filteredRescues = rescues.filter((r) => {
          const rDate = new Date(r.created_at);
          return r.status?.toLowerCase() === 'completed' &&
                 rDate.getMonth() === currentMonth && rDate.getFullYear() === currentYear;
        });
        filename = `Revenue_Report_${rangeLabel}_${currentYear}.xlsx`;
      } else if (range === 'last') {
        const lastMonthDate = new Date();
        lastMonthDate.setMonth(now.getMonth() - 1);
        const lastMonth = lastMonthDate.getMonth();
        const lastMonthYear = lastMonthDate.getFullYear();
        rangeLabel = lastMonthDate.toLocaleString('default', { month: 'long' });
        filteredApps = appointments.filter((a) => {
          const appDate = new Date(getDateValue(a.schedule_date, a.created_at));
          return a.status?.toLowerCase() === 'completed' && a.payment_status?.toLowerCase() === 'paid' &&
                 appDate.getMonth() === lastMonth && appDate.getFullYear() === lastMonthYear;
        });
        filteredRescues = rescues.filter((r) => {
          const rDate = new Date(r.created_at);
          return r.status?.toLowerCase() === 'completed' &&
                 rDate.getMonth() === lastMonth && rDate.getFullYear() === lastMonthYear;
        });
        filename = `Revenue_Report_${rangeLabel}_${lastMonthYear}.xlsx`;
      } else if (range === 'year') {
        rangeLabel = `Full_Year_${currentYear}`;
        filteredApps = appointments.filter((a) => {
          const appDate = new Date(getDateValue(a.schedule_date, a.created_at));
          return a.status?.toLowerCase() === 'completed' && a.payment_status?.toLowerCase() === 'paid' &&
                 appDate.getFullYear() === currentYear;
        });
        filteredRescues = rescues.filter((r) => {
          const rDate = new Date(r.created_at);
          return r.status?.toLowerCase() === 'completed' &&
                 rDate.getFullYear() === currentYear;
        });
        filename = `Revenue_Report_${rangeLabel}.xlsx`;
      }

      if (filteredApps.length === 0 && filteredRescues.length === 0) {
        toast.error(`No completed records found for ${rangeLabel.replace('_', ' ')}.`);
        setIsExportPopoverOpen(false);
        return;
      }

      // Prepare data for Excel
      const appData: RevenueExportRow[] = filteredApps.map(a => ({
        'Type': 'Appointment',
        'Date': new Date(getDateValue(a.schedule_date, a.created_at)).toLocaleDateString(),
        'Customer': `${a.customer_firstname || a.firstname} ${a.customer_lastname || a.lastname}`,
        'Details': a.services && a.services.length > 0 
          ? getServiceNames(a.services)
          : a.service_name || "Repair/Maintenance",
        'Amount': toNumber(a.total_price),
        'Status': a.status || ''
      }));

      const rescueData: RevenueExportRow[] = filteredRescues.map(r => ({
        'Type': 'Rescue',
        'Date': new Date(r.created_at).toLocaleDateString(),
        'Customer': `${r.customer_firstname} ${r.customer_lastname}`,
        'Details': r.problem_type || r.problem_description || "Emergency Rescue",
        'Amount': toNumber(r.rescue_fee) + toNumber(r.service_fee),
        'Status': r.status
      }));

      const combinedData = [...appData, ...rescueData];

      // Add a total row
      const totalRevenue = combinedData.reduce((acc, curr) => acc + curr['Amount'], 0);
      combinedData.push({
        'Type': 'TOTAL REVENUE',
        'Date': '',
        'Customer': '',
        'Details': '',
        'Amount': totalRevenue,
        'Status': ''
      });

      // Create workbook and worksheet
      const ws = XLSX.utils.json_to_sheet(combinedData);
      const wscols = [{wch: 12}, {wch: 15}, {wch: 25}, {wch: 40}, {wch: 12}, {wch: 12}];
      ws['!cols'] = wscols;

      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "Revenue Report");

      XLSX.writeFile(wb, filename);
      toast.success(`Revenue report for ${rangeLabel.replace('_', ' ')} exported!`);
      setIsExportPopoverOpen(false);
    } catch (err) {
      console.error("Export Error:", err);
      toast.error("Failed to export revenue data.");
    }
  };

  return (
    <div style={styles.container}>
      <DataPoller onPoll={fetchBackground} interval={10000} />
      {/* Stat Cards */}
      <div style={styles.statsGrid}>
        <StatCard 
          title="Monthly Total Bookings" 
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
          title="Monthly Revenue" 
          value={loading ? "..." : `₱${stats.monthlyRevenue.toLocaleString()}`} 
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

      {/* Monthly Charts Section */}
      <div style={styles.topChartsGrid}>
        <div style={styles.chartCard}>
          <div style={styles.chartHeader}>
            <div style={styles.chartTitleGroup}>
              <ClipboardList size={20} style={{ color: '#3B82F6' }} />
              <h3 style={styles.chartTitle}>Total Bookings</h3>
            </div>
            <div style={styles.chartLegend}>
              <div style={styles.legendItem}>
                <div style={{ ...styles.legendDot, backgroundColor: '#3B82F6' }} />
                <span>Monthly Count</span>
              </div>
            </div>
          </div>
          <div style={styles.chartWrapper}>
            <Line 
              data={{
                labels: MONTHS,
                datasets: [
                  {
                    label: 'Bookings',
                    data: stats.yearlyBookings,
                    borderColor: '#3B82F6',
                    backgroundColor: 'rgba(59, 130, 246, 0.1)',
                    tension: 0.4,
                    fill: true,
                    pointBackgroundColor: '#3B82F6',
                    pointBorderColor: '#fff',
                    pointBorderWidth: 2,
                    pointRadius: 4,
                  }
                ]
              }}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: { display: false },
                  tooltip: { 
                    mode: 'index', 
                    intersect: false,
                    callbacks: {
                      label: (context) => {
                        const value = context.parsed.y;
                        return value !== null && value !== undefined 
                          ? `Bookings: ${value.toLocaleString()}` 
                          : '';
                      }
                    }
                  }
                },
                scales: {
                  y: { beginAtZero: true, grid: { color: '#F1F5F9' }, ticks: { font: { size: 11 } } },
                  x: { grid: { display: false }, ticks: { font: { size: 11 } } }
                }
              }}
            />
          </div>
        </div>

        <div style={styles.chartCard}>
          <div style={styles.chartHeader}>
            <div style={styles.chartTitleGroup}>
              <CircleDollarSign size={20} style={{ color: '#22C55E' }} />
              <h3 style={styles.chartTitle}>Total Revenue</h3>
            </div>
            <div style={styles.chartLegend}>
              <div style={styles.legendItem}>
                <div style={{ ...styles.legendDot, backgroundColor: '#22C55E' }} />
                <span>Monthly Revenue</span>
              </div>
            </div>
          </div>
          <div style={styles.chartWrapper}>
            <Line 
              data={{
                labels: MONTHS,
                datasets: [
                  {
                    label: 'Revenue',
                    data: stats.yearlyRevenue,
                    borderColor: '#22C55E',
                    backgroundColor: 'rgba(34, 197, 94, 0.1)',
                    tension: 0.4,
                    fill: true,
                    pointBackgroundColor: '#22C55E',
                    pointBorderColor: '#fff',
                    pointBorderWidth: 2,
                    pointRadius: 4,
                  }
                ]
              }}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: { display: false },
                  tooltip: {
                    mode: 'index',
                    intersect: false,
                    callbacks: {
                      label: (context) => {
                        const value = context.parsed.y;
                        return value !== null && value !== undefined 
                          ? `₱${value.toLocaleString()}` 
                          : '';
                      }
                    }
                  }
                },
                scales: {
                  y: {
                    beginAtZero: true,
                    grid: { color: '#F1F5F9' },
                    ticks: {
                      callback: (value) => typeof value === 'number' ? `₱${value.toLocaleString()}` : value,
                      font: { size: 11 }
                    }
                  },
                  x: { grid: { display: false }, ticks: { font: { size: 11 } } }
                }
              }}
            />
          </div>
        </div>
      </div>

      {/* Recent Bookings Table */}
      <div style={styles.tableCard}>
        <div style={styles.tableHeaderSection}>
          <h3 style={styles.tableTitle}>Recent Appointments</h3>
          
          <div style={{ position: 'relative' }} ref={exportPopoverRef}>
            <button 
              style={styles.exportBtn} 
              onClick={() => setIsExportPopoverOpen(!isExportPopoverOpen)} 
              disabled={loading}
            >
              <Download size={16} />
              Export Revenue
              <ChevronDown size={14} style={{ marginLeft: '4px' }} />
            </button>

            {isExportPopoverOpen && (
              <div style={styles.exportPopover}>
                <div style={styles.popoverHeader}>Select Range</div>
                <button 
                  style={{ ...styles.popoverItem, backgroundColor: hoveredRange === 'current' ? '#F8FAFC' : 'transparent', color: hoveredRange === 'current' ? '#2563EB' : '#475569' }} 
                  onMouseEnter={() => setHoveredRange('current')}
                  onMouseLeave={() => setHoveredRange(null)}
                  onClick={() => handleExportRevenue('current')}
                >
                  Current Month
                </button>
                <button 
                  style={{ ...styles.popoverItem, backgroundColor: hoveredRange === 'last' ? '#F8FAFC' : 'transparent', color: hoveredRange === 'last' ? '#2563EB' : '#475569' }} 
                  onMouseEnter={() => setHoveredRange('last')}
                  onMouseLeave={() => setHoveredRange(null)}
                  onClick={() => handleExportRevenue('last')}
                >
                  Last Month
                </button>
                <button 
                  style={{ ...styles.popoverItem, backgroundColor: hoveredRange === 'year' ? '#F8FAFC' : 'transparent', color: hoveredRange === 'year' ? '#2563EB' : '#475569' }} 
                  onMouseEnter={() => setHoveredRange('year')}
                  onMouseLeave={() => setHoveredRange(null)}
                  onClick={() => handleExportRevenue('year')}
                >
                  Full Year ({new Date().getFullYear()})
                </button>
              </div>
            )}
          </div>
        </div>
        
        <div style={styles.tableWrapper}>
          <table style={styles.table}>
            <thead>
              <tr style={styles.tableHeaderRow}>
                
                <th style={styles.tableHeader}>Customer</th>
                <th style={styles.tableHeader}>Service</th>
                <th style={styles.tableHeader}>Amount</th>
                <th style={styles.tableHeader}>Status</th>
                <th style={styles.tableHeader}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading && appointments.length === 0 ? (
                <Loading variant="table" colSpan={5} message="Loading" />
              ) : recentBookings.length === 0 ? (
                <tr><td colSpan={5} style={styles.loadingCell}>No Appointments found.</td></tr>
              ) : (
                recentBookings.map((booking) => {
                  const statusStyle = getStatusStyle(booking.status);
                  const customerImage = booking.customer_id
                    ? getImageUrl(usersById[booking.customer_id]?.image_url)
                    : null;
                  const customerImageSrc = customerImage || Default;

                  return (
                    <tr key={booking.appointment_id} style={styles.tableRow}>
                      <td style={styles.textCell}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                          <img
                            src={customerImageSrc}
                            alt="Customer"
                            style={{
                              width: '28px',
                              height: '28px',
                              borderRadius: '50%',
                              objectFit: 'cover',
                              border: '0px solid',
                              flexShrink: 0,
                            }}
                          />
                          <span>
                            {booking.customer_firstname || booking.firstname} {booking.customer_lastname || booking.lastname}
                          </span>
                        </div>
                      </td>
                      <td style={styles.textCell}>
                        {booking.services && booking.services.length > 0 
                          ? getServiceNames(booking.services)
                          : booking.service_name || "Repair/Maintenance"}
                      </td>
                      <td style={styles.amountCell}>₱{toNumber(booking.total_price).toLocaleString()}</td>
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

      {/* Recent Rescue Bookings Table */}
      <div style={{ ...styles.tableCard, marginTop: '24px' }}>
        <div style={styles.tableHeaderSection}>
          <h3 style={styles.tableTitle}>Recent Rescue Bookings</h3>
        </div>
        
        <div style={styles.tableWrapper}>
          <table style={styles.table}>
            <thead>
              <tr style={styles.tableHeaderRow}>
                <th style={styles.tableHeader}>Date</th>
                <th style={styles.tableHeader}>Customer</th>
                <th style={styles.tableHeader}>Issue</th>
                <th style={styles.tableHeader}>Revenue</th>
                <th style={styles.tableHeader}>Status</th>
                <th style={styles.tableHeader}>Payment</th>
              </tr>
            </thead>
            <tbody>
              {loading && rescues.length === 0 ? (
                <Loading variant="table" colSpan={6} message="Loading rescue data..." />
              ) : recentRescuesTableData.length === 0 ? (
                <tr><td colSpan={6} style={styles.loadingCell}>No rescue records found.</td></tr>
              ) : (
                recentRescuesTableData.map((rescue) => {
                  const statusStyle = getStatusStyle(rescue.status);
                  const isPaid = rescue.payment_status?.toLowerCase() === 'paid';
                  const customerName = getFullName(rescue.customer_firstname, rescue.customer_lastname, `Customer #${rescue.customer_id}`);

                  return (
                    <tr key={rescue.tracking_id} style={styles.tableRow}>
                      <td style={styles.textCell}>{new Date(rescue.created_at).toLocaleDateString()}</td>
                      <td style={styles.textCell}>{customerName}</td>
                      <td style={styles.textCell}>{rescue.problem_type || rescue.problem_description || "Emergency Rescue"}</td>
                      <td style={styles.amountCell}>₱{(toNumber(rescue.rescue_fee) + toNumber(rescue.service_fee)).toLocaleString()}</td>
                      <td style={styles.cell}>
                        <span style={{
                          ...styles.statusBadge,
                          backgroundColor: statusStyle.bg,
                          color: statusStyle.color,
                        }}>
                          {rescue.status}
                        </span>
                      </td>
                      <td style={styles.cell}>
                        <span style={{
                          ...styles.statusBadge,
                          backgroundColor: isPaid ? '#D1FAE5' : '#F3F4F6',
                          color: isPaid ? '#065F46' : '#64748B',
                        }}>
                          {rescue.payment_status || 'Unpaid'}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Revenue Chart Section */}
      <div style={styles.chartCard}>
        <div style={styles.chartHeader}>
          <div style={styles.chartTitleGroup}>
            <TrendingUp size={20} style={{ color: '#2563EB' }} />
            <h3 style={styles.chartTitle}>Revenue Comparison</h3>
          </div>
          <div style={styles.chartLegend}>
            <div style={styles.legendItem}>
              <div style={{ ...styles.legendDot, backgroundColor: '#94A3B8' }} />
              <span>Past Month</span>
            </div>
            <div style={styles.legendItem}>
              <div style={{ ...styles.legendDot, backgroundColor: '#3B82F6' }} />
              <span>Current Month</span>
            </div>
          </div>
        </div>
        <div style={styles.chartWrapper}>
          <Line 
            data={{
              labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
              datasets: [
                {
                  label: 'Past Month',
                  data: stats.pastWeekly,
                  borderColor: '#94A3B8',
                  backgroundColor: 'rgba(148, 163, 184, 0.1)',
                  tension: 0.4,
                  fill: true,
                  pointRadius: 0,
                  borderDash: [5, 5],
                },
                {
                  label: 'Current Month',
                  data: stats.currentWeekly,
                  borderColor: '#3B82F6',
                  backgroundColor: 'rgba(59, 130, 246, 0.1)',
                  tension: 0.4,
                  fill: true,
                  pointBackgroundColor: '#3B82F6',
                  pointBorderColor: '#fff',
                  pointBorderWidth: 2,
                  pointRadius: 4,
                  pointHoverRadius: 6,
                }
              ]
            }}
            options={{
              responsive: true,
              maintainAspectRatio: false,
              plugins: {
                legend: { display: false },
                tooltip: {
                  mode: 'index',
                  intersect: false,
                  callbacks: {
                    label: (context) => {
                      const value = context.parsed.y;
                      return value !== null ? `₱${value.toLocaleString()}` : '';
                    }
                  }
                }
              },
              scales: {
                y: {
                  beginAtZero: true,
                  grid: { color: '#F1F5F9' },
                  ticks: {
                    callback: (value) => `₱${value.toLocaleString()}`,
                    font: { size: 11 }
                  }
                },
                x: {
                  grid: { display: false },
                  ticks: { font: { size: 11 } }
                }
              }
            }}
          />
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
                    selectedBooking.services.map((s, idx) => (
                      <div key={idx} style={styles.detailValueContainer}>
                        <Package size={16} style={styles.detailIcon} />
                        <span style={styles.detailValue}>{s.service_name} (₱{toNumber(s.price).toLocaleString()})</span>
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
                    <span style={styles.detailValue}>
                      {selectedBooking.schedule_date ? new Date(selectedBooking.schedule_date).toLocaleDateString() : 'No date'}
                    </span>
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
                    ₱{toNumber(selectedBooking.total_price).toLocaleString()}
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
  topChartsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(450px, 1fr))',
    gap: '24px',
    marginTop: '24px',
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
  exportBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '8px 16px',
    backgroundColor: '#eff6ff',
    color: '#2563eb',
    border: 'none',
    borderRadius: '10px',
    fontSize: '13px',
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'all 0.2s',
  },
  exportPopover: {
    position: 'absolute',
    top: 'calc(100% + 8px)',
    right: 0,
    backgroundColor: '#fff',
    borderRadius: '12px',
    boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)',
    border: '1px solid #F1F5F9',
    zIndex: 100,
    width: '200px',
    overflow: 'hidden',
    padding: '8px',
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
  },
  popoverHeader: {
    padding: '8px 12px',
    fontSize: '11px',
    fontWeight: 700,
    color: '#94A3B8',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
  },
  popoverItem: {
    padding: '10px 12px',
    fontSize: '13px',
    fontWeight: 500,
    color: '#475569',
    backgroundColor: 'transparent',
    border: 'none',
    borderRadius: '8px',
    textAlign: 'left',
    cursor: 'pointer',
    transition: 'all 0.2s',
    display: 'block',
    width: '100%',
  },

  /* Chart Styles */
  chartCard: {
    backgroundColor: '#fff',
    borderRadius: '16px',
    padding: '24px',
    boxShadow: '0 4px 20px rgba(0, 0, 0, 0.05)',
  },
  chartHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '24px',
  },
  chartTitleGroup: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
  },
  chartTitle: {
    fontSize: '18px',
    fontWeight: 700,
    color: '#111827',
    margin: 0,
  },
  chartLegend: {
    display: 'flex',
    gap: '16px',
  },
  legendItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    fontSize: '12px',
    color: '#64748B',
    fontWeight: 500,
  },
  legendDot: {
    width: '8px',
    height: '8px',
    borderRadius: '50%',
  },
  chartWrapper: {
    height: '300px',
    width: '100%',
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

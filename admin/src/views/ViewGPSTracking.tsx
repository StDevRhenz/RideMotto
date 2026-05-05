import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

import { useTrackingData } from '@/hooks/useTrackingData';
import { useGPSSocket } from '@/hooks/useGPSSocket';
import { useMapMarkers } from '@/hooks/useMapMarkers';
import type { TabId, TabConfig } from '@/types/tracking.types';
import { 
  Navigation, 
  Activity, 
  Wrench, 
  History, 
  MapPin, 
  AlertCircle,
  Info,
  Clock,
  User as UserIcon,
  ChevronRight
} from 'lucide-react';

const UPLOADS_BASE = import.meta.env.VITE_UPLOADS_URL;
const TAGUIG_CENTER: L.LatLngTuple = [14.5176, 121.0509];
const DEFAULT_ZOOM = 14;

function getFullName(firstname: string | null | undefined,lastname: string | null | undefined,fallback: string) {
  if (firstname && lastname) {
    return `${firstname} ${lastname}`;
  }
  if (firstname) {
    return firstname;
  }
  if (lastname) {
    return lastname;
  }
  return fallback;
}

function getImageSrc(url: string | null | undefined) {
  if (!url) return null;
  if (url.startsWith('http')) return url;
  return `${UPLOADS_BASE}${url}`;
}

const StatCard = ({ label, count, sub, icon, iconBg, iconColor }: {label: string; count: number; sub: string; icon: React.ReactNode; iconBg: string; iconColor: string;}) => (
  <div style={styles.statCard}>
    <div style={{ ...styles.statIconContainer, backgroundColor: iconBg }}>
      {React.cloneElement(icon as React.ReactElement, { size: 24, color: iconColor })}
    </div>
    <div>
      <p style={styles.statLabel}>{label}</p>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
        <p style={styles.statValue}>{count}</p>
        <span style={{ fontSize: '12px', color: '#64748B', fontWeight: 500 }}>{sub}</span>
      </div>
    </div>
  </div>
);

const CTag = ({ children, variant }: {children: React.ReactNode; variant: 'gray' | 'red' | 'green' | 'blue';}) => {
  let badgeStyles = { backgroundColor: '#F3F4F6', color: '#64748B' };
  
  if (variant === 'red') badgeStyles = { backgroundColor: '#FEE2E2', color: '#991B1B' };
  if (variant === 'green') badgeStyles = { backgroundColor: '#DCFCE7', color: '#166534' };
  if (variant === 'blue') badgeStyles = { backgroundColor: '#DBEAFE', color: '#1E40AF' };

  return (
    <span style={{ ...styles.badge, ...badgeStyles }}>
      {children}
    </span>
  );
};

const StatusBadge = ({ status }: { status: string }) => {
  if (status === 'Completed') return <CTag variant="green">{status}</CTag>;
  if (status === 'En Route' || status === 'en_route' || status === 'Arrived') return <CTag variant="blue">{status}</CTag>;
  if (status === 'requesting' || status === 'Cancelled') return <CTag variant="red">{status}</CTag>;
  return <CTag variant="gray">{status}</CTag>;
};

const EmptyState = ({ text }: { text: string }) => (
  <div style={styles.emptyState}>
    <Info size={24} color="#94A3B8" />
    <p>{text}</p>
  </div>
);

const SkeletonCard = () => (
  <div style={styles.skeletonCard} />
);

const ViewGPSTracking: React.FC = () => {
  const mapRef = useRef<L.Map | null>(null);
  const [activeTab,  setActiveTab]  = useState<TabId>('need-rescue');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const {
    needRescueList, activeJobs, mechanics, recentRescues,
    loading, error,
    fetchAll, setNeedRescueList, setActiveJobs, setError,
  } = useTrackingData();

  const markersRef = useMapMarkers({
    mapRef, activeTab, needRescueList, activeJobs, mechanics,
    onMarkerClick: setSelectedId,
  });

  useGPSSocket({ fetchAll, setNeedRescueList, setActiveJobs, setError, markersRef });

  // Map init
  useEffect(() => {
    if (!mapRef.current) {
      // Leaflet broken image fix for Vite bundlers
      L.Marker.prototype.options.icon = L.icon({
        iconUrl: icon,
        shadowUrl: iconShadow,
        iconSize: [25, 41],
        iconAnchor: [12, 41],
      });
      mapRef.current = L.map('gps-map').setView(TAGUIG_CENTER, DEFAULT_ZOOM);
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors',
      }).addTo(mapRef.current);
    }
    fetchAll();
  }, [fetchAll]);

  // Map cleanup
  useEffect(() => {
    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, []);

  const tabs: TabConfig[] = [
    { id: 'need-rescue', label: 'Need Rescue', count: needRescueList.length, icon: <Navigation /> },
    { id: 'active',      label: 'En Route',    count: activeJobs.length,     icon: <Activity />   },
    { id: 'mechanics',   label: 'Mechanics',   count: mechanics.length,      icon: <Wrench />     },
    { id: 'history',     label: 'History',     count: recentRescues.length,  icon: <History />    },
  ];

  const activeTabConfig = tabs.find((t) => t.id === activeTab);

  return (
    <div style={styles.pageContainer}>

      {/* Error Notification */}
      {error && (
        <div style={styles.errorBanner}>
          <AlertCircle size={20} />
          <span>{error}</span>
        </div>
      )}

      {/* Stat Cards Grid */}
      <div style={styles.statsGrid}>
        <StatCard 
          label="Need Rescue" 
          count={needRescueList.length} 
          sub="active requests" 
          icon={<Navigation />} 
          iconBg="#FEF2F2" 
          iconColor="#EF4444" 
        />
        <StatCard 
          label="En Route" 
          count={activeJobs.length} 
          sub="ongoing jobs" 
          icon={<Activity />} 
          iconBg="#EFF6FF" 
          iconColor="#3B82F6" 
        />
        <StatCard 
          label="Mechanics" 
          count={mechanics.length} 
          sub="available now" 
          icon={<Wrench />} 
          iconBg="#F0FDF4" 
          iconColor="#10B981" 
        />
        <StatCard 
          label="History" 
          count={recentRescues.length} 
          sub="recent completions" 
          icon={<History />} 
          iconBg="#F3E8FF" 
          iconColor="#A855F7" 
        />
      </div>

      {/* Body Section */}
      <div style={styles.mainContent}>
        
        {/* Left: Map Card */}
        <div style={styles.mapCard}>
          <div style={styles.cardHeader}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <MapPin size={20} color="#2563EB" />
              <h3 style={styles.cardTitle}>Live GPS Monitoring</h3>
            </div>
            <div style={styles.legend}>
              <div style={styles.legendItem}>
                <span style={{ ...styles.legendDot, backgroundColor: '#EF4444' }} />
                <span>Rescue</span>
              </div>
              <div style={styles.legendItem}>
                <span style={{ ...styles.legendDot, backgroundColor: '#3B82F6' }} />
                <span>Customer</span>
              </div>
              <div style={styles.legendItem}>
                <span style={{ ...styles.legendDot, backgroundColor: '#10B981' }} />
                <span>Mechanic</span>
              </div>
            </div>
          </div>
          <div style={styles.mapContainer}>
            <div id="gps-map" style={{ width: '100%', height: '100%', minHeight: 500 }} />
          </div>
        </div>

        {/* Right: Interaction Panel */}
        <div style={styles.sidePanel}>
          
          {/* Tabs Container */}
          <div style={styles.tabsCard}>
            <div style={styles.tabsList}>
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  style={{
                    ...styles.tabButton,
                    color: activeTab === tab.id ? '#2563EB' : '#64748B',
                    borderBottom: activeTab === tab.id ? '2px solid #2563EB' : '2px solid transparent',
                    backgroundColor: activeTab === tab.id ? '#EFF6FF' : 'transparent',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    {React.cloneElement(tab.icon as React.ReactElement, { size: 16 })}
                    <span>{tab.label}</span>
                  </div>
                  <span style={{
                    ...styles.tabBadge,
                    backgroundColor: activeTab === tab.id ? '#2563EB' : '#E2E8F0',
                    color: activeTab === tab.id ? '#fff' : '#64748B',
                  }}>
                    {tab.count}
                  </span>
                </button>
              ))}
            </div>

            {/* List Section */}
            <div style={styles.listContainer}>
              {loading ? (
                <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <SkeletonCard />
                  <SkeletonCard />
                  <SkeletonCard />
                </div>
              ) : (
                <div style={styles.scrollArea}>
                  {/* Need Rescue */}
                  {activeTab === 'need-rescue' && needRescueList.length === 0 && (
                    <EmptyState text="No active rescue requests" />
                  )}
                  {activeTab === 'need-rescue' && needRescueList.length > 0 && (
                    <div style={styles.itemList}>
                      {needRescueList.map((item) => {
                        const key = item.tracking_id != null
                          ? `need-t-${item.tracking_id}`
                          : `need-c-${item.customer_id}`;
                        const imgSrc = getImageSrc(item.problem_image_url);
                        const name = getFullName(item.customer_firstname, item.customer_lastname, `Customer #${item.customer_id}`);

                        return (
                          <div
                            key={key}
                            onClick={() => setSelectedId(key)}
                            style={{
                              ...styles.itemCard,
                              borderColor: selectedId === key ? '#EF4444' : '#F1F5F9',
                              backgroundColor: selectedId === key ? '#FEF2F2' : '#fff',
                            }}
                          >
                            <div style={{ display: 'flex', gap: '12px' }}>
                              {imgSrc ? (
                                <img src={imgSrc} alt="" style={styles.itemImage} />
                              ) : (
                                <div style={{ ...styles.itemImage, backgroundColor: '#F8FAFC', display: 'flex', alignItems: 'center', justifyCenter: 'center' }}>
                                  <MapPin size={20} color="#CBD5E1" />
                                </div>
                              )}
                              <div style={{ flex: 1, minWidth: 0 }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                  <span style={styles.itemName}>{name}</span>
                                  {item.tracking_id != null && (
                                    <span style={styles.itemTag}>#{item.tracking_id}</span>
                                  )}
                                </div>
                                <p style={styles.itemDesc}>{item.problem_description || 'No description provided'}</p>
                                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginTop: '8px' }}>
                                  {item.problem_type && <CTag variant="red">{item.problem_type}</CTag>}
                                  {item.vehicle_type && (
                                    <CTag variant="gray">
                                      {item.vehicle_type}{item.vehicle_unit ? ` · ${item.vehicle_unit}` : ''}
                                    </CTag>
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* Active Jobs */}
                  {activeTab === 'active' && activeJobs.length === 0 && (
                    <EmptyState text="No active jobs right now" />
                  )}
                  {activeTab === 'active' && activeJobs.length > 0 && (
                    <div style={styles.itemList}>
                      {activeJobs.map((job) => {
                        const key = `job-c-${job.customer_id}`;
                        const customerName = getFullName(job.customer_firstname, job.customer_lastname, `Customer #${job.customer_id}`);
                        const mechanicName = getFullName(job.mechanic_firstname, job.mechanic_lastname, `Mechanic #${job.mechanic_id}`);

                        return (
                          <div
                            key={job.tracking_id}
                            onClick={() => setSelectedId(key)}
                            style={{
                              ...styles.itemCard,
                              borderColor: selectedId === key ? '#3B82F6' : '#F1F5F9',
                              backgroundColor: selectedId === key ? '#EFF6FF' : '#fff',
                            }}
                          >
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                              <div style={{ minWidth: 0 }}>
                                <p style={styles.itemName}>{customerName}</p>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '4px' }}>
                                  <Wrench size={14} color="#10B981" />
                                  <span style={{ fontSize: '12px', color: '#64748B' }}>{mechanicName}</span>
                                </div>
                              </div>
                              <StatusBadge status={job.status} />
                            </div>
                            <p style={styles.itemDesc}>{job.problem_description || '—'}</p>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* Mechanics */}
                  {activeTab === 'mechanics' && mechanics.length === 0 && (
                    <EmptyState text="No mechanics online" />
                  )}
                  {activeTab === 'mechanics' && mechanics.length > 0 && (
                    <div style={styles.itemList}>
                      {mechanics.map((m) => {
                        const name = getFullName(m.firstname, m.lastname, `Mechanic #${m.user_id}`);
                        const firstLetter = name.charAt(0).toUpperCase();

                        return (
                          <div key={m.user_id} style={styles.itemCard}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                              <div style={styles.avatar}>
                                {firstLetter}
                              </div>
                              <div style={{ flex: 1, minWidth: 0 }}>
                                <p style={styles.itemName}>{name}</p>
                                {m.specialty && <p style={styles.itemDesc}>{m.specialty}</p>}
                              </div>
                              {m.availability && <CTag variant="green">{m.availability}</CTag>}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* History */}
                  {activeTab === 'history' && recentRescues.length === 0 && (
                    <EmptyState text="No rescue history yet" />
                  )}
                  {activeTab === 'history' && recentRescues.length > 0 && (
                    <div style={styles.itemList}>
                      {recentRescues.map((r) => {
                        const customerName = getFullName(r.customer_firstname, r.customer_lastname, `Customer #${r.customer_id}`);
                        const mechanicName = r.mechanic_id
                          ? getFullName(r.mechanic_firstname, r.mechanic_lastname, `#${r.mechanic_id}`)
                          : null;

                        return (
                          <div key={r.tracking_id} style={styles.itemCard}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                              <div style={{ minWidth: 0 }}>
                                <p style={styles.itemName}>{customerName}</p>
                                {mechanicName && (
                                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '4px' }}>
                                    <Clock size={14} color="#94A3B8" />
                                    <span style={{ fontSize: '12px', color: '#64748B' }}>{mechanicName}</span>
                                  </div>
                                )}
                              </div>
                              <StatusBadge status={r.status} />
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '10px' }}>
                               <p style={{ ...styles.itemDesc, flex: 1 }}>{r.problem_description || '—'}</p>
                               {r.rescue_fee != null && (
                                 <span style={{ fontSize: '14px', fontWeight: 700, color: '#F59E0B' }}>₱{r.rescue_fee}</span>
                               )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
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
    display: 'flex',
    flexDirection: 'column',
    gap: '24px',
  },
  errorBanner: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '16px 24px',
    backgroundColor: '#FEF2F2',
    border: '1px solid #FECACA',
    borderRadius: '16px',
    color: '#B91C1C',
    fontSize: '14px',
    fontWeight: 600,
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
    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
    border: '1px solid #F1F5F9',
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
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
  },
  statValue: {
    fontSize: '28px',
    fontWeight: 800,
    color: '#1E293B',
    margin: 0,
    lineHeight: 1,
  },
  mainContent: {
    display: 'flex',
    flexDirection: 'row',
    gap: '24px',
    alignItems: 'flex-start',
    flexWrap: 'wrap',
  },
  mapCard: {
    flex: 2,
    minWidth: '600px',
    backgroundColor: '#fff',
    borderRadius: '24px',
    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
    border: '1px solid #F1F5F9',
    overflow: 'hidden',
    display: 'flex',
    flexDirection: 'column',
  },
  cardHeader: {
    padding: '20px 24px',
    borderBottom: '1px solid #F1F5F9',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardTitle: {
    fontSize: '18px',
    fontWeight: 700,
    color: '#1E293B',
    margin: 0,
  },
  legend: {
    display: 'flex',
    gap: '16px',
    alignItems: 'center',
  },
  legendItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    fontSize: '12px',
    fontWeight: 600,
    color: '#64748B',
  },
  legendDot: {
    width: '10px',
    height: '10px',
    borderRadius: '50%',
  },
  mapContainer: {
    height: '600px',
    width: '100%',
    position: 'relative',
    zIndex: 1,
  },
  sidePanel: {
    flex: 1,
    minWidth: '320px',
    display: 'flex',
    flexDirection: 'column',
    gap: '24px',
    height: '100%',
  },
  tabsCard: {
    backgroundColor: '#fff',
    borderRadius: '24px',
    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
    border: '1px solid #F1F5F9',
    overflow: 'hidden',
    display: 'flex',
    flexDirection: 'column',
    height: '685px',
  },
  tabsList: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    borderBottom: '1px solid #F1F5F9',
  },
  tabButton: {
    padding: '16px',
    border: 'none',
    cursor: 'pointer',
    fontSize: '13px',
    fontWeight: 700,
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    transition: 'all 0.2s',
  },
  tabBadge: {
    padding: '2px 8px',
    borderRadius: '10px',
    fontSize: '11px',
    fontWeight: 700,
  },
  listContainer: {
    flex: 1,
    overflow: 'hidden',
    display: 'flex',
    flexDirection: 'column',
  },
  scrollArea: {
    flex: 1,
    overflowY: 'auto',
    padding: '16px',
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  itemList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  itemCard: {
    padding: '16px',
    borderRadius: '16px',
    border: '1px solid #F1F5F9',
    cursor: 'pointer',
    transition: 'all 0.2s',
  },
  itemImage: {
    width: '48px',
    height: '48px',
    borderRadius: '12px',
    objectFit: 'cover',
    flexShrink: 0,
  },
  itemName: {
    fontSize: '14px',
    fontWeight: 700,
    color: '#1E293B',
    display: 'block',
  },
  itemTag: {
    fontSize: '10px',
    fontWeight: 700,
    color: '#94A3B8',
    fontFamily: 'monospace',
  },
  itemDesc: {
    fontSize: '12px',
    color: '#64748B',
    lineHeight: '1.5',
    margin: '4px 0 0 0',
    display: '-webkit-box',
    WebkitLineClamp: 2,
    WebkitBoxOrient: 'vertical',
    overflow: 'hidden',
  },
  avatar: {
    width: '40px',
    height: '40px',
    borderRadius: '50%',
    backgroundColor: '#EFF6FF',
    color: '#2563EB',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 700,
    fontSize: '14px',
  },
  badge: {
    padding: '4px 10px',
    borderRadius: '8px',
    fontSize: '11px',
    fontWeight: 700,
    display: 'inline-block',
  },
  emptyState: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '12px',
    padding: '40px 20px',
    textAlign: 'center',
    color: '#94A3B8',
    fontSize: '14px',
  },
  skeletonCard: {
    height: '80px',
    borderRadius: '16px',
    backgroundColor: '#F8FAFC',
    animation: 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
  },
};

export default ViewGPSTracking;
import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

import { useTrackingData } from '@/hooks/useTrackingData';
import { useGPSSocket } from '@/hooks/useGPSSocket';
import { useMapMarkers } from '@/hooks/useMapMarkers';
import type { TabId, TabConfig } from '@/types/tracking.types';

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


const StatCard = ({ label, count, sub, accent }: {label: string; count: number; sub: string; accent: string;}) => (
  <div
    className="bg-white border border-[#e5e2d9] rounded-2xl px-4 py-3 flex flex-col gap-1"
    style={{ borderLeft: `3px solid ${accent}` }}
  >
    <p className="text-[10px] uppercase tracking-widest text-[#aaa]">{label}</p>
    <p className="text-3xl font-medium text-[#1a1a1a] leading-none">{count}</p>
    <p className="text-[10px] text-[#bbb]">{sub}</p>
  </div>
);

const CTag = ({ children, variant }: {children: React.ReactNode; variant: 'gray' | 'red' | 'green' | 'blue';}) => {
  let className = 'inline-block text-[10px] px-2 py-0.5 rounded-full border ';

  if (variant === 'red')   className += 'bg-[#fef2f2] text-[#b91c1c] border-[#fecaca]';
  if (variant === 'green') className += 'bg-[#f0fdf4] text-[#15803d] border-[#bbf7d0]';
  if (variant === 'blue')  className += 'bg-[#eff6ff] text-[#1d4ed8] border-[#bfdbfe]';
  if (variant === 'gray')  className += 'bg-[#f0ede6] text-[#777] border-[#e5e2d9]';

  return <span className={className}>{children}</span>;
};

const StatusBadge = ({ status }: { status: string }) => {
  if (status === 'Completed') return <CTag variant="green">{status}</CTag>;
  if (status === 'En Route' || status === 'en_route' || status === 'Arrived') return <CTag variant="blue">{status}</CTag>;
  if (status === 'requesting' || status === 'Cancelled') return <CTag variant="red">{status}</CTag>;
  return <CTag variant="gray">{status}</CTag>;
};

const EmptyState = ({ text }: { text: string }) => (
  <div className="flex items-center justify-center py-12 text-sm text-[#bbb]">{text}</div>
);

const SkeletonCard = () => (
  <div className="rounded-xl border border-[#ede9e0] bg-[#faf9f7] p-3 animate-pulse h-20" />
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
    { id: 'need-rescue', label: 'Need rescue', count: needRescueList.length },
    { id: 'active',      label: 'En route',    count: activeJobs.length     },
    { id: 'mechanics',   label: 'Mechanics',   count: mechanics.length      },
    { id: 'history',     label: 'History',     count: recentRescues.length  },
  ];

  const activeTabConfig = tabs.find((t) => t.id === activeTab);

  return (
    <div className="flex flex-col gap-5">

      {/* Error */}
      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-[#fecaca] bg-[#fef2f2] px-4 py-2.5 text-sm text-[#b91c1c]">
          <svg className="w-4 h-4 shrink-0" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M8.485 2.495c.673-1.167 2.357-1.167 3.03 0l6.28 10.875c.673 1.167-.17 2.625-1.516 2.625H3.72c-1.347 0-2.189-1.458-1.515-2.625L8.485 2.495zM10 6a.75.75 0 01.75.75v3.5a.75.75 0 01-1.5 0v-3.5A.75.75 0 0110 6zm0 9a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
          </svg>
          {error}
        </div>
      )}

      {/* Stat cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <StatCard label="Need rescue" count={needRescueList.length} sub="active requests" accent="#ef4444" />
        <StatCard label="En route"    count={activeJobs.length}     sub="ongoing jobs"    accent="#3b82f6" />
        <StatCard label="Mechanics"   count={mechanics.length}      sub="available now"   accent="#10b981" />
        <StatCard label="History"     count={recentRescues.length}  sub="last 30 days"    accent="#a855f7" />
      </div>

      {/* Tabs */}
      <div className="flex border-b border-[#e5e2d9]">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-5 py-2.5 text-sm border-b-2 -mb-px transition-all duration-150 whitespace-nowrap ${
              activeTab === tab.id
                ? 'border-[#1a1a1a] text-[#1a1a1a] font-medium'
                : 'border-transparent text-[#999] hover:text-[#555]'
            }`}
          >
            {tab.label}
            <span className={`inline-flex items-center justify-center w-[18px] h-[18px] rounded-full text-[10px] font-medium transition-all ${
              activeTab === tab.id ? 'bg-[#1a1a1a] text-white' : 'bg-[#f0ede6] text-[#888]'
            }`}>
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      {/* Body */}
      <div className="flex flex-col lg:flex-row gap-4">

        {/* Map */}
        <div className="flex-1 rounded-2xl border border-[#e5e2d9] overflow-hidden" style={{ minHeight: 440 }}>
          <div id="gps-map" style={{ width: '100%', height: '100%', minHeight: 440 }} />
        </div>

        {/* Sidebar */}
        <div className="w-full lg:w-80 xl:w-[320px] flex flex-col gap-3">

          {/* Legend */}
          <div className="bg-white border border-[#e5e2d9] rounded-2xl px-4 py-2.5 flex items-center gap-4 flex-wrap">
            <span className="text-[10px] uppercase tracking-widest text-[#aaa]">Legend</span>
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#ef4444]" />
              <span className="text-xs text-[#666]">Rescue</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#3b82f6]" />
              <span className="text-xs text-[#666]">Customer</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#10b981]" />
              <span className="text-xs text-[#666]">Mechanic</span>
            </div>
          </div>

          {/* List panel */}
          <div className="bg-white border border-[#e5e2d9] rounded-2xl overflow-hidden flex flex-col" style={{ maxHeight: 390 }}>
            <div className="flex items-center justify-between px-4 py-3 border-b border-[#f0ede6] shrink-0">
              <span className="text-sm font-medium text-[#1a1a1a]">{activeTabConfig?.label}</span>
              <span className="text-xs text-[#bbb]">{activeTabConfig?.count} items</span>
            </div>

            <div
              className="overflow-y-auto flex-1 p-2.5 space-y-1.5"
              style={{ scrollbarWidth: 'thin', scrollbarColor: '#e0ddd6 transparent' }}
            >
              {loading ? (
                <div className="space-y-2">
                  <SkeletonCard />
                  <SkeletonCard />
                  <SkeletonCard />
                </div>
              ) : (
                <>
                  {/* Need Rescue */}
                  {activeTab === 'need-rescue' && needRescueList.length === 0 && (
                    <EmptyState text="No active rescue requests" />
                  )}
                  {activeTab === 'need-rescue' && needRescueList.length > 0 && (
                    <div className="space-y-1.5">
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
                            className={`rounded-xl border p-3 cursor-pointer transition-all duration-150 ${
                              selectedId === key
                                ? 'border-[#ef4444] bg-[#fff8f8]'
                                : 'border-[#ede9e0] bg-[#faf9f7] hover:border-[#d0cdc4] hover:bg-white'
                            }`}
                          >
                            <div className="flex gap-2.5">
                              {imgSrc ? (
                                <img src={imgSrc} alt="" className="w-11 h-11 object-cover rounded-lg shrink-0" />
                              ) : (
                                <div className="w-11 h-11 rounded-lg bg-[#fef2f2] shrink-0" />
                              )}
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between gap-1">
                                  <span className="text-sm font-medium text-[#1a1a1a] truncate">{name}</span>
                                  {item.tracking_id != null && (
                                    <span className="text-[10px] text-[#ccc] font-mono shrink-0">#{item.tracking_id}</span>
                                  )}
                                </div>
                                <p className="text-xs text-[#888] mt-0.5 line-clamp-2 leading-relaxed">
                                  {item.problem_description || '—'}
                                </p>
                                <div className="flex gap-1 flex-wrap mt-1.5">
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
                    <div className="space-y-1.5">
                      {activeJobs.map((job) => {
                        const key = `job-c-${job.customer_id}`;
                        const customerName = getFullName(job.customer_firstname, job.customer_lastname, `Customer #${job.customer_id}`);
                        const mechanicName = getFullName(job.mechanic_firstname, job.mechanic_lastname, `Mechanic #${job.mechanic_id}`);

                        return (
                          <div
                            key={job.tracking_id}
                            onClick={() => setSelectedId(key)}
                            className={`rounded-xl border p-3 cursor-pointer transition-all duration-150 ${
                              selectedId === key
                                ? 'border-[#3b82f6] bg-[#f8fbff]'
                                : 'border-[#ede9e0] bg-[#faf9f7] hover:border-[#d0cdc4] hover:bg-white'
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium text-[#1a1a1a] truncate">{customerName}</p>
                                <div className="flex items-center gap-1.5 mt-0.5">
                                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                                  <span className="text-xs text-[#888] truncate">{mechanicName}</span>
                                </div>
                                <p className="text-xs text-[#888] mt-1.5 line-clamp-2">{job.problem_description || '—'}</p>
                              </div>
                              <StatusBadge status={job.status} />
                            </div>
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
                    <div className="space-y-1.5">
                      {mechanics.map((m) => {
                        const name = getFullName(m.firstname, m.lastname, `Mechanic #${m.user_id}`);
                        const firstLetter = name.charAt(0).toUpperCase();

                        return (
                          <div
                            key={m.user_id}
                            className="rounded-xl border border-[#ede9e0] bg-[#faf9f7] p-3 hover:border-[#d0cdc4] hover:bg-white transition-all duration-150"
                          >
                            <div className="flex items-center gap-2.5">
                              <div className="w-8 h-8 rounded-full bg-[#e8f5f0] flex items-center justify-center text-xs font-medium text-[#0f6e56] shrink-0">
                                {firstLetter}
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium text-[#1a1a1a] truncate">{name}</p>
                                {m.specialty && <p className="text-xs text-[#888]">{m.specialty}</p>}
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
                    <div className="space-y-1.5">
                      {recentRescues.map((r) => {
                        const customerName = getFullName(r.customer_firstname, r.customer_lastname, `Customer #${r.customer_id}`);
                        const mechanicName = r.mechanic_id
                          ? getFullName(r.mechanic_firstname, r.mechanic_lastname, `#${r.mechanic_id}`)
                          : null;

                        return (
                          <div
                            key={r.tracking_id}
                            className="rounded-xl border border-[#ede9e0] bg-[#faf9f7] p-3 hover:border-[#d0cdc4] hover:bg-white transition-all duration-150"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium text-[#1a1a1a] truncate">{customerName}</p>
                                {mechanicName && (
                                  <div className="flex items-center gap-1.5 mt-0.5">
                                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                                    <span className="text-xs text-[#888] truncate">{mechanicName}</span>
                                  </div>
                                )}
                                <p className="text-xs text-[#888] mt-1.5 line-clamp-2">{r.problem_description || '—'}</p>
                              </div>
                              <div className="flex flex-col items-end gap-1.5 shrink-0">
                                <StatusBadge status={r.status} />
                                {r.rescue_fee != null && (
                                  <span className="text-xs font-medium text-amber-600">₱{r.rescue_fee}</span>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ViewGPSTracking;
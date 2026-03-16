// BAWAL GALAWIN
import React, { useEffect, useRef, useState, useCallback } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

import { getAdminSocket, disconnectAdminSocket } from '@/config/socket';
import {
  getNeedRescueTrackings,
  getActiveMechanics,
  getActiveJobs,
  getRecentRescues,
  type NeedRescueItem,
  type ActiveMechanicItem,
  type ActiveJobItem,
  type RecentRescueItem,
} from '@/services/trackingService';

// Taguig area (BGC / C-6) — default map view
const TAGUIG_CENTER: L.LatLngTuple = [14.5176, 121.0509];
const DEFAULT_ZOOM = 14;

const UPLOADS_BASE =
  import.meta.env.VITE_UPLOADS_URL ||
  (import.meta.env.VITE_BASE_URL ? new URL(import.meta.env.VITE_BASE_URL).origin : 'http://localhost:5000');

type TabId = 'need-rescue' | 'active' | 'mechanics' | 'history';

// Custom marker icons (simple colored circles for customer vs mechanic)
function createMarkerIcon(color: string, label: string) {
  return L.divIcon({
    className: 'custom-marker',
    html: `<div style="background:${color};width:28px;height:28px;border-radius:50%;border:2px solid #fff;box-shadow:0 1px 4px rgba(0,0,0,0.4);display:flex;align-items:center;justify-content:center;color:#fff;font-size:11px;font-weight:bold;">${label}</div>`,
    iconSize: [28, 28],
    iconAnchor: [14, 14],
  });
}

const NEED_RESCUE_ICON = createMarkerIcon('#dc2626', '!'); // red — need rescue
const CUSTOMER_ICON = createMarkerIcon('#2563eb', 'C'); // blue — customer (active job)
const MECHANIC_ICON = createMarkerIcon('#16a34a', 'M'); // green — mechanic
const DEFAULT_ICON = L.icon({
  iconUrl: icon,
  shadowUrl: iconShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

const ViewGPSTracking: React.FC = () => {
  const mapRef = useRef<L.Map | null>(null);
  const markersRef = useRef<Map<string, L.Marker>>(new Map());

  const [activeTab, setActiveTab] = useState<TabId>('need-rescue');
  const [needRescueList, setNeedRescueList] = useState<NeedRescueItem[]>([]);
  const [activeJobs, setActiveJobs] = useState<ActiveJobItem[]>([]);
  const [mechanics, setMechanics] = useState<ActiveMechanicItem[]>([]);
  const [recentRescues, setRecentRescues] = useState<RecentRescueItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const fetchAll = useCallback(async () => {
    setError(null);
    setLoading(true);
    try {
      const [needRescue, jobs, mech, rescues] = await Promise.all([
        getNeedRescueTrackings(),
        getActiveJobs(),
        getActiveMechanics(),
        getRecentRescues(30),
      ]);
      setNeedRescueList(needRescue);
      setActiveJobs(jobs);
      setMechanics(mech);
      setRecentRescues(rescues);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load data');
    } finally {
      setLoading(false);
    }
  }, []);

  // Map init — Taguig center
  useEffect(() => {
    L.Marker.prototype.options.icon = DEFAULT_ICON;
    if (!mapRef.current) {
      mapRef.current = L.map('map').setView(TAGUIG_CENTER, DEFAULT_ZOOM);
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors',
      }).addTo(mapRef.current);
    }
    fetchAll();
  }, [fetchAll]);

  // Socket: real-time updates
  useEffect(() => {
    const socket = getAdminSocket();

    socket.on('new_customer_request', (data: {
      customerId: string;
      lat: number;
      lng: number;
      problem: string;
      problemType?: string | null;
      vehicleType?: string | null;
      vehicleUnit?: string | null;
      problemImageUrl?: string | null;
      customerName?: string | null;
      tracking_id?: number | null;
    }) => {
      const nameParts = (data.customerName || 'Unknown').trim().split(/\s+/);
      const item: NeedRescueItem = {
        tracking_id: data.tracking_id ?? null,
        customer_id: Number(data.customerId),
        customer_lat: data.lat,
        customer_long: data.lng,
        problem_description: data.problem || 'Need roadside assistance',
        problem_type: data.problemType ?? null,
        vehicle_type: data.vehicleType ?? null,
        vehicle_unit: data.vehicleUnit ?? null,
        problem_image_url: data.problemImageUrl ?? null,
        status: 'requesting',
        created_at: new Date().toISOString(),
        customer_firstname: nameParts[0] || null,
        customer_lastname: nameParts.slice(1).join(' ') || null,
      };
      setNeedRescueList((prev) => {
        const exists = prev.some((r) => r.customer_id === item.customer_id && r.status === 'requesting');
        if (exists) return prev;
        return [item, ...prev];
      });
    });

    socket.on('customer_cancelled', (data: { customerId: string }) => {
      setNeedRescueList((prev) => prev.filter((r) => String(r.customer_id) !== data.customerId));
    });

    socket.on('tracking_status_update', (data: { customerId: string; status: string }) => {
      if (data.status === 'requesting') return;
      const cid = data.customerId;
      setNeedRescueList((prev) => prev.filter((r) => String(r.customer_id) !== cid));
      if (data.status === 'Completed') {
        setActiveJobs((prev) => prev.filter((j) => String(j.customer_id) !== cid));
        fetchAll();
      }
    });

    socket.on('mechanic_accepted', (data: { customerId: string; trackingId?: number }) => {
      setNeedRescueList((prev) => prev.filter((r) => String(r.customer_id) !== data.customerId));
      fetchAll(); // refresh active jobs so new job appears
    });

    socket.on('customer_location_update', (data: { customerId: string; lat: number; lng: number }) => {
      setActiveJobs((prev) =>
        prev.map((j) =>
          String(j.customer_id) === data.customerId
            ? { ...j, customer_lat: data.lat, customer_long: data.lng }
            : j
        )
      );
      const key = `job-c-${data.customerId}`;
      const m = markersRef.current.get(key);
      if (m) m.setLatLng([data.lat, data.lng]);
    });

    socket.on('mechanic_location_update', (data: { mechanicId: string; lat: number; lng: number }) => {
      setActiveJobs((prev) =>
        prev.map((j) =>
          String(j.mechanic_id) === data.mechanicId
            ? { ...j, mechanic_lat: data.lat, mechanic_long: data.lng }
            : j
        )
      );
      const key = `job-m-${data.mechanicId}`;
      const m = markersRef.current.get(key);
      if (m) m.setLatLng([data.lat, data.lng]);
    });

    socket.on('job_completed', (data: { customerId: string }) => {
      const cid = data.customerId;
      setActiveJobs((prev) => prev.filter((j) => String(j.customer_id) !== cid));
      markersRef.current.get(`job-c-${cid}`)?.remove();
      markersRef.current.delete(`job-c-${cid}`);
      fetchAll();
    });

    socket.on('connect_error', () => setError('Socket disconnected. Reconnecting…'));
    socket.on('connect', () => setError(null));

    return () => {
      socket.off('new_customer_request');
      socket.off('customer_cancelled');
      socket.off('tracking_status_update');
      socket.off('mechanic_accepted');
      socket.off('customer_location_update');
      socket.off('mechanic_location_update');
      socket.off('job_completed');
      socket.off('connect_error');
      socket.off('connect');
    };
  }, [fetchAll]);

  // Sync markers to map based on tab and data
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const toRemove: string[] = [];
    markersRef.current.forEach((_, key) => {
      if (key.startsWith('need-') && activeTab !== 'need-rescue') toRemove.push(key);
      if ((key.startsWith('job-c-') || key.startsWith('job-m-')) && activeTab !== 'active') toRemove.push(key);
      if (key.startsWith('mech-') && activeTab !== 'mechanics') toRemove.push(key);
    });
    toRemove.forEach((key) => {
      markersRef.current.get(key)?.remove();
      markersRef.current.delete(key);
    });

    if (activeTab === 'need-rescue') {
      const needRescueKeys = new Set(
        needRescueList.map((item) =>
          item.tracking_id != null ? `need-t-${item.tracking_id}` : `need-c-${item.customer_id}`
        )
      );
      markersRef.current.forEach((_, key) => {
        if (key.startsWith('need-') && !needRescueKeys.has(key)) {
          markersRef.current.get(key)?.remove();
          markersRef.current.delete(key);
        }
      });
      needRescueList.forEach((item) => {
        const key = item.tracking_id != null ? `need-t-${item.tracking_id}` : `need-c-${item.customer_id}`;
        if (markersRef.current.has(key)) return;
        const lat = Number(item.customer_lat);
        const lng = Number(item.customer_long);
        if (Number.isNaN(lat) || Number.isNaN(lng)) return;
        const marker = L.marker([lat, lng], { icon: NEED_RESCUE_ICON })
          .addTo(map)
          .bindPopup(
            `<strong>Need rescue</strong><br/>${item.problem_description || '—'}<br/>` +
              (item.problem_type ? `Type: ${item.problem_type}<br/>` : '') +
              (item.vehicle_type ? `Vehicle: ${item.vehicle_type}${item.vehicle_unit ? ` – ${item.vehicle_unit}` : ''}<br/>` : '') +
              (item.customer_firstname || item.customer_lastname
                ? `Customer: ${[item.customer_firstname, item.customer_lastname].filter(Boolean).join(' ')}`
                : '')
          );
        marker.on('click', () => setSelectedId(key));
        markersRef.current.set(key, marker);
      });
    }

    if (activeTab === 'active') {
      const activeJobKeys = new Set<string>();
      activeJobs.forEach((job) => {
        activeJobKeys.add(`job-c-${job.customer_id}`);
        activeJobKeys.add(`job-m-${job.mechanic_id}`);
      });
      markersRef.current.forEach((_, key) => {
        if ((key.startsWith('job-c-') || key.startsWith('job-m-')) && !activeJobKeys.has(key)) {
          markersRef.current.get(key)?.remove();
          markersRef.current.delete(key);
        }
      });
      activeJobs.forEach((job) => {
        const cid = String(job.customer_id);
        const mid = String(job.mechanic_id);
        const latC = job.customer_lat != null ? Number(job.customer_lat) : null;
        const lngC = job.customer_long != null ? Number(job.customer_long) : null;
        const latM = job.mechanic_lat != null ? Number(job.mechanic_lat) : null;
        const lngM = job.mechanic_long != null ? Number(job.mechanic_long) : null;
        const nameC = [job.customer_firstname, job.customer_lastname].filter(Boolean).join(' ') || `Customer #${cid}`;
        const nameM = [job.mechanic_firstname, job.mechanic_lastname].filter(Boolean).join(' ') || `Mechanic #${mid}`;
        if (latC != null && !Number.isNaN(latC) && lngC != null && !Number.isNaN(lngC)) {
          const key = `job-c-${cid}`;
          let marker = markersRef.current.get(key);
          if (!marker) {
            marker = L.marker([latC, lngC], { icon: CUSTOMER_ICON })
              .addTo(map)
              .bindPopup(`<strong>Customer</strong> ${nameC}<br/>Status: ${job.status}`);
            marker.on('click', () => setSelectedId(key));
            markersRef.current.set(key, marker);
          } else {
            marker.setLatLng([latC, lngC]);
          }
        }
        if (latM != null && !Number.isNaN(latM) && lngM != null && !Number.isNaN(lngM)) {
          const key = `job-m-${mid}`;
          let marker = markersRef.current.get(key);
          if (!marker) {
            marker = L.marker([latM, lngM], { icon: MECHANIC_ICON })
              .addTo(map)
              .bindPopup(`<strong>Mechanic</strong> ${nameM}<br/>Status: ${job.status}`);
            marker.on('click', () => setSelectedId(key));
            markersRef.current.set(key, marker);
          } else {
            marker.setLatLng([latM, lngM]);
          }
        }
      });
    }

    if (activeTab === 'mechanics') {
      mechanics.forEach((m) => {
        if (m.lat == null || m.lng == null) return;
        const lat = Number(m.lat);
        const lng = Number(m.lng);
        if (Number.isNaN(lat) || Number.isNaN(lng)) return;
        const key = `mech-${m.user_id}`;
        if (markersRef.current.has(key)) return;
        const name = [m.firstname, m.lastname].filter(Boolean).join(' ') || `Mechanic #${m.user_id}`;
        const marker = L.marker([lat, lng], { icon: MECHANIC_ICON })
          .addTo(map)
          .bindPopup(`<strong>Available</strong><br/>${name}`);
        marker.on('click', () => setSelectedId(key));
        markersRef.current.set(key, marker);
      });
    }
  }, [activeTab, needRescueList, activeJobs, mechanics]);

  useEffect(() => {
    return () => {
      markersRef.current.forEach((m) => m.remove());
      markersRef.current.clear();
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
      disconnectAdminSocket();
    };
  }, []);

  const tabs: { id: TabId; label: string }[] = [
    { id: 'need-rescue', label: 'Need Rescue' },
    { id: 'active', label: 'Active (En Route)' },
    { id: 'mechanics', label: 'Available Mechanics' },
    { id: 'history', label: 'Previous Rescued' },
  ];

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-xl font-semibold">GPS Tracking – Taguig Area</h1>
      {error && (
        <div className="rounded-md bg-amber-100 text-amber-800 px-3 py-2 text-sm">{error}</div>
      )}
      <div className="flex flex-wrap gap-2 border-b border-gray-200 pb-2">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
              activeTab === tab.id
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>
      <div className="flex flex-col lg:flex-row gap-4">
        <div className="flex-1 min-h-[400px] lg:min-h-[500px] rounded-lg border border-gray-300 overflow-hidden">
          <div
            id="map"
            style={{
              height: '100%',
              minHeight: '400px',
              width: '100%',
              borderRadius: '8px',
            }}
          />
        </div>
        <div className="w-full lg:w-96 flex flex-col gap-2 max-h-[500px] overflow-hidden">
          <h2 className="font-medium text-gray-700">
            {activeTab === 'need-rescue' && `Need rescue (${needRescueList.length})`}
            {activeTab === 'active' && `En route / Arrived (${activeJobs.length})`}
            {activeTab === 'mechanics' && `Available mechanics (${mechanics.length})`}
            {activeTab === 'history' && `Recent rescues (${recentRescues.length})`}
          </h2>
          {loading ? (
            <p className="text-sm text-gray-500">Loading…</p>
          ) : (
            <>
              {activeTab === 'need-rescue' && (
                <ul className="space-y-2 overflow-y-auto pr-1">
                  {needRescueList.length === 0 ? (
                    <p className="text-sm text-gray-500">No active rescue requests.</p>
                  ) : (
                    needRescueList.map((item) => {
                      const key = item.tracking_id != null ? `need-t-${item.tracking_id}` : `need-c-${item.customer_id}`;
                      const imgSrc = item.problem_image_url
                        ? item.problem_image_url.startsWith('http')
                          ? item.problem_image_url
                          : `${UPLOADS_BASE}${item.problem_image_url}`
                        : null;
                      return (
                        <li
                          key={key}
                          onClick={() => setSelectedId(key)}
                          className={`rounded-lg border p-3 cursor-pointer text-left transition ${
                            selectedId === key ? 'border-blue-500 bg-blue-50' : 'border-gray-200 bg-white hover:bg-gray-50'
                          }`}
                        >
                          <div className="flex gap-2">
                            {imgSrc && (
                              <img src={imgSrc} alt="Problem" className="w-14 h-14 object-cover rounded" />
                            )}
                            <div className="flex-1 min-w-0">
                              <div className="font-medium text-gray-900 truncate">
                                {[item.customer_firstname, item.customer_lastname].filter(Boolean).join(' ') || `Customer #${item.customer_id}`}
                              </div>
                              {item.tracking_id != null && <div className="text-xs text-gray-500">#{item.tracking_id}</div>}
                              <p className="text-sm text-gray-600 mt-0.5 line-clamp-2">{item.problem_description || '—'}</p>
                              <div className="flex flex-wrap gap-1 mt-1">
                                {item.problem_type && (
                                  <span className="text-xs px-2 py-0.5 rounded bg-gray-200 text-gray-700">{item.problem_type}</span>
                                )}
                                {item.vehicle_type && (
                                  <span className="text-xs px-2 py-0.5 rounded bg-gray-200 text-gray-700">
                                    {item.vehicle_type}
                                    {item.vehicle_unit ? ` · ${item.vehicle_unit}` : ''}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                        </li>
                      );
                    })
                  )}
                </ul>
              )}
              {activeTab === 'active' && (
                <ul className="space-y-2 overflow-y-auto pr-1">
                  {activeJobs.length === 0 ? (
                    <p className="text-sm text-gray-500">No active jobs. Mechanic and customer will appear here when en route.</p>
                  ) : (
                    activeJobs.map((job) => (
                      <li
                        key={job.tracking_id}
                        onClick={() => setSelectedId(`job-c-${job.customer_id}`)}
                        className={`rounded-lg border p-3 cursor-pointer text-left transition ${
                          selectedId === `job-c-${job.customer_id}` ? 'border-blue-500 bg-blue-50' : 'border-gray-200 bg-white hover:bg-gray-50'
                        }`}
                      >
                        <div className="font-medium text-gray-900">
                          {[job.customer_firstname, job.customer_lastname].filter(Boolean).join(' ') || `Customer #${job.customer_id}`}
                        </div>
                        <div className="text-xs text-gray-500">→ Mechanic: {[job.mechanic_firstname, job.mechanic_lastname].filter(Boolean).join(' ') || `#${job.mechanic_id}`}</div>
                        <p className="text-sm text-gray-600 mt-0.5">{job.problem_description || '—'}</p>
                        <span className="inline-block mt-1 text-xs px-2 py-0.5 rounded bg-green-100 text-green-800">{job.status}</span>
                      </li>
                    ))
                  )}
                </ul>
              )}
              {activeTab === 'mechanics' && (
                <ul className="space-y-2 overflow-y-auto pr-1">
                  {mechanics.length === 0 ? (
                    <p className="text-sm text-gray-500">No mechanics online.</p>
                  ) : (
                    mechanics.map((m) => (
                      <li key={m.user_id} className="rounded-lg border border-gray-200 bg-white p-3">
                        <div className="font-medium text-gray-900">
                          {[m.firstname, m.lastname].filter(Boolean).join(' ') || `Mechanic #${m.user_id}`}
                        </div>
                        {m.specialty && <div className="text-xs text-gray-600">{m.specialty}</div>}
                        {m.availability && (
                          <span className="inline-block mt-1 text-xs px-2 py-0.5 rounded bg-gray-200 text-gray-700">{m.availability}</span>
                        )}
                      </li>
                    ))
                  )}
                </ul>
              )}
              {activeTab === 'history' && (
                <ul className="space-y-2 overflow-y-auto pr-1">
                  {recentRescues.length === 0 ? (
                    <p className="text-sm text-gray-500">No rescue history yet.</p>
                  ) : (
                    recentRescues.map((r) => (
                      <li key={r.tracking_id} className="rounded-lg border border-gray-200 bg-white p-3">
                        <div className="font-medium text-gray-900">
                          {[r.customer_firstname, r.customer_lastname].filter(Boolean).join(' ') || `Customer #${r.customer_id}`}
                        </div>
                        <div className="text-xs text-gray-500">
                          {r.mechanic_id
                            ? `Mechanic: ${[r.mechanic_firstname, r.mechanic_lastname].filter(Boolean).join(' ') || `#${r.mechanic_id}`}`
                            : '—'}
                        </div>
                        <p className="text-sm text-gray-600 mt-0.5">{r.problem_description || '—'}</p>
                        <div className="flex flex-wrap gap-1 mt-1">
                          <span className="text-xs px-2 py-0.5 rounded bg-gray-200 text-gray-700">{r.status}</span>
                          {r.rescue_fee != null && (
                            <span className="text-xs px-2 py-0.5 rounded bg-amber-100 text-amber-800">₱{r.rescue_fee}</span>
                          )}
                        </div>
                      </li>
                    ))
                  )}
                </ul>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default ViewGPSTracking;

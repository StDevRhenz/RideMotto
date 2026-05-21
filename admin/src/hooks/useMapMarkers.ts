import { useEffect, useRef } from 'react';
import L from 'leaflet';
import type { NeedRescueItem, ActiveJobItem, ActiveMechanicItem } from '@/services/trackingService';
import type { TabId } from '@/types/tracking.types';

const NEED_RESCUE_ICON = createMarkerIcon('#ef4444', '!');
const CUSTOMER_ICON = createMarkerIcon('#3b82f6', 'C');
const MECHANIC_ICON = createMarkerIcon('#10b981', 'M');

function createMarkerIcon(color: string, label: string) {
  return L.divIcon({
    className: 'custom-marker',
    html: `<div style="background:${color};width:30px;height:30px;border-radius:50%;border:2.5px solid #fff;box-shadow:0 2px 8px rgba(0,0,0,0.18);display:flex;align-items:center;justify-content:center;color:#fff;font-size:11px;font-weight:600;">${label}</div>`,
    iconSize: [30, 30],
    iconAnchor: [15, 15],
  });
}

interface UseMapMarkersProps {
  mapRef: React.MutableRefObject<L.Map | null>;
  activeTab: TabId;
  needRescueList: NeedRescueItem[];
  activeJobs: ActiveJobItem[];
  mechanics: ActiveMechanicItem[];
  onMarkerClick: (key: string) => void;
}

export function useMapMarkers({
  mapRef,
  activeTab,
  needRescueList,
  activeJobs,
  mechanics,
  onMarkerClick,
}: UseMapMarkersProps) {
  const markersRef = useRef<Map<string, L.Marker>>(new Map());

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

    if (activeTab === 'need-rescue') syncNeedRescueMarkers(map, needRescueList, markersRef, onMarkerClick);
    if (activeTab === 'active')      syncActiveJobMarkers(map, activeJobs, markersRef, onMarkerClick);
    if (activeTab === 'mechanics')   syncMechanicMarkers(map, mechanics, markersRef, onMarkerClick);
  }, [activeTab, needRescueList, activeJobs, mechanics, mapRef, onMarkerClick]);

  useEffect(() => {
    const markers = markersRef.current;

    return () => {
      markers.forEach((m) => m.remove());
      markers.clear();
    };
  }, []);

  return markersRef;
}

function syncNeedRescueMarkers(
  map: L.Map,
  list: NeedRescueItem[],
  markersRef: React.MutableRefObject<Map<string, L.Marker>>,
  onClick: (key: string) => void,
) {
  const validKeys = new Set(list.map((item) =>
    item.tracking_id != null ? `need-t-${item.tracking_id}` : `need-c-${item.customer_id}`
  ));

  markersRef.current.forEach((_, key) => {
    if (key.startsWith('need-') && !validKeys.has(key)) {
      markersRef.current.get(key)?.remove();
      markersRef.current.delete(key);
    }
  });

  list.forEach((item) => {
    const key = item.tracking_id != null ? `need-t-${item.tracking_id}` : `need-c-${item.customer_id}`;
    if (markersRef.current.has(key)) return;

    const lat = Number(item.customer_lat);
    const lng = Number(item.customer_long);
    if (Number.isNaN(lat) || Number.isNaN(lng)) return;

    const name = [item.customer_firstname, item.customer_lastname].filter(Boolean).join(' ');
    const marker = L.marker([lat, lng], { icon: NEED_RESCUE_ICON }).addTo(map).bindPopup(
      `<strong>Need rescue</strong><br/>${item.problem_description || '—'}<br/>` +
      (item.problem_type ? `Type: ${item.problem_type}<br/>` : '') +
      (item.vehicle_type ? `Vehicle: ${item.vehicle_type}${item.vehicle_unit ? ` – ${item.vehicle_unit}` : ''}<br/>` : '') +
      (name ? `Customer: ${name}` : '')
    );
    marker.on('click', () => onClick(key));
    markersRef.current.set(key, marker);
  });
}

function syncActiveJobMarkers(
  map: L.Map,
  jobs: ActiveJobItem[],
  markersRef: React.MutableRefObject<Map<string, L.Marker>>,
  onClick: (key: string) => void,
) {
  const validKeys = new Set<string>();
  jobs.forEach((job) => {
    validKeys.add(`job-c-${job.customer_id}`);
    validKeys.add(`job-m-${job.mechanic_id}`);
  });

  markersRef.current.forEach((_, key) => {
    if ((key.startsWith('job-c-') || key.startsWith('job-m-')) && !validKeys.has(key)) {
      markersRef.current.get(key)?.remove();
      markersRef.current.delete(key);
    }
  });

  jobs.forEach((job) => {
    const cid = String(job.customer_id);
    const mid = String(job.mechanic_id);
    const nameC = [job.customer_firstname, job.customer_lastname].filter(Boolean).join(' ') || `Customer #${cid}`;
    const nameM = [job.mechanic_firstname, job.mechanic_lastname].filter(Boolean).join(' ') || `Mechanic #${mid}`;

    const latC = job.customer_lat != null ? Number(job.customer_lat) : null;
    const lngC = job.customer_long != null ? Number(job.customer_long) : null;
    if (latC != null && !Number.isNaN(latC) && lngC != null && !Number.isNaN(lngC)) {
      const key = `job-c-${cid}`;
      let m = markersRef.current.get(key);
      if (!m) {
        m = L.marker([latC, lngC], { icon: CUSTOMER_ICON }).addTo(map)
          .bindPopup(`<strong>Customer</strong> ${nameC}<br/>Status: ${job.status}`);
        m.on('click', () => onClick(key));
        markersRef.current.set(key, m);
      } else m.setLatLng([latC, lngC]);
    }

    const latM = job.mechanic_lat != null ? Number(job.mechanic_lat) : null;
    const lngM = job.mechanic_long != null ? Number(job.mechanic_long) : null;
    if (latM != null && !Number.isNaN(latM) && lngM != null && !Number.isNaN(lngM)) {
      const key = `job-m-${mid}`;
      let m = markersRef.current.get(key);
      if (!m) {
        m = L.marker([latM, lngM], { icon: MECHANIC_ICON }).addTo(map)
          .bindPopup(`<strong>Mechanic</strong> ${nameM}<br/>Status: ${job.status}`);
        m.on('click', () => onClick(key));
        markersRef.current.set(key, m);
      } else m.setLatLng([latM, lngM]);
    }
  });
}

function syncMechanicMarkers(
  map: L.Map,
  mechanics: ActiveMechanicItem[],
  markersRef: React.MutableRefObject<Map<string, L.Marker>>,
  onClick: (key: string) => void,
) {
  mechanics.forEach((m) => {
    if (m.lat == null || m.lng == null) return;
    const lat = Number(m.lat);
    const lng = Number(m.lng);
    if (Number.isNaN(lat) || Number.isNaN(lng)) return;

    const key = `mech-${m.user_id}`;
    if (markersRef.current.has(key)) return;

    const name = [m.firstname, m.lastname].filter(Boolean).join(' ') || `Mechanic #${m.user_id}`;
    const marker = L.marker([lat, lng], { icon: MECHANIC_ICON }).addTo(map)
      .bindPopup(`<strong>Available</strong><br/>${name}`);
    marker.on('click', () => onClick(key));
    markersRef.current.set(key, marker);
  });
}

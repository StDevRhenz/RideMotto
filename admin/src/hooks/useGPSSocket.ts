import { useEffect } from 'react';
import { getAdminSocket, disconnectAdminSocket } from '@/config/socket';
import type { NeedRescueItem, ActiveJobItem } from '@/services/trackingService';

interface UseGPSSocketProps {
  fetchAll: () => Promise<void>;
  setNeedRescueList: React.Dispatch<React.SetStateAction<NeedRescueItem[]>>;
  setActiveJobs: React.Dispatch<React.SetStateAction<ActiveJobItem[]>>;
  setError: React.Dispatch<React.SetStateAction<string | null>>;
  markersRef: React.MutableRefObject<Map<string, L.Marker>>;
}

export function useGPSSocket({
  fetchAll,
  setNeedRescueList,
  setActiveJobs,
  setError,
  markersRef,
}: UseGPSSocketProps) {
  useEffect(() => {
    const socket = getAdminSocket();

    socket.on('new_customer_request', (data: {
      customerId: string; lat: number; lng: number; problem: string;
      problemType?: string | null; vehicleType?: string | null;
      vehicleUnit?: string | null; problemImageUrl?: string | null;
      customerName?: string | null; tracking_id?: number | null;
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
        return exists ? prev : [item, ...prev];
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

    socket.on('mechanic_accepted', (data: { customerId: string }) => {
      setNeedRescueList((prev) => prev.filter((r) => String(r.customer_id) !== data.customerId));
      fetchAll();
    });

    socket.on('customer_location_update', (data: { customerId: string; lat: number; lng: number }) => {
      setActiveJobs((prev) =>
        prev.map((j) =>
          String(j.customer_id) === data.customerId
            ? { ...j, customer_lat: data.lat, customer_long: data.lng }
            : j
        )
      );
      markersRef.current.get(`job-c-${data.customerId}`)?.setLatLng([data.lat, data.lng]);
    });

    socket.on('mechanic_location_update', (data: { mechanicId: string; lat: number; lng: number }) => {
      setActiveJobs((prev) =>
        prev.map((j) =>
          String(j.mechanic_id) === data.mechanicId
            ? { ...j, mechanic_lat: data.lat, mechanic_long: data.lng }
            : j
        )
      );
      markersRef.current.get(`job-m-${data.mechanicId}`)?.setLatLng([data.lat, data.lng]);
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
      [
        'new_customer_request', 'customer_cancelled', 'tracking_status_update',
        'mechanic_accepted', 'customer_location_update', 'mechanic_location_update',
        'job_completed', 'connect_error', 'connect',
      ].forEach((e) => socket.off(e));
      disconnectAdminSocket();
    };
  }, [fetchAll, setNeedRescueList, setActiveJobs, setError, markersRef]);
}
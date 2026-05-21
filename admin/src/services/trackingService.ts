import { apiFetch } from '../config/api';

export interface NeedRescueItem {
  tracking_id: number | null;
  customer_id: number;
  customer_lat: number;
  customer_long: number;
  problem_description: string;
  problem_type: string | null;
  vehicle_type: string | null;
  vehicle_unit: string | null;
  problem_image_url: string | null;
  status: string;
  created_at: string;
  customer_firstname?: string | null;
  customer_lastname?: string | null;
  customer_phone?: string | null;
}

export interface ActiveMechanicItem {
  user_id: number;
  socket_id: string;
  lat: number | null;
  lng: number | null;
  firstname: string | null;
  lastname: string | null;
  phone: string | null;
  specialty: string | null;
  availability: string | null;
  connected_at: string;
  last_activity: string;
}

export interface ActiveJobItem {
  tracking_id: number;
  customer_id: number;
  mechanic_id: number;
  customer_lat: number | null;
  customer_long: number | null;
  mechanic_lat: number | null;
  mechanic_long: number | null;
  status: string;
  problem_description: string | null;
  problem_type: string | null;
  vehicle_type: string | null;
  vehicle_unit: string | null;
  created_at: string;
  updated_at: string;
  customer_firstname: string | null;
  customer_lastname: string | null;
  customer_phone: string | null;
  mechanic_firstname: string | null;
  mechanic_lastname: string | null;
  mechanic_phone: string | null;
}

export interface RecentRescueItem {
  tracking_id: number;
  customer_id: number;
  mechanic_id: number | null;
  customer_lat: number | null;
  customer_long: number | null;
  mechanic_lat: number | null;
  mechanic_long: number | null;
  status: string;
  problem_description: string | null;
  problem_type: string | null;
  vehicle_type: string | null;
  vehicle_unit: string | null;
  problem_image_url: string | null;
  created_at: string;
  updated_at: string;
  customer_firstname: string | null;
  customer_lastname: string | null;
  customer_phone: string | null;
  mechanic_firstname: string | null;
  mechanic_lastname: string | null;
  mechanic_phone: string | null;
  rescue_fee: number | null;
  service_fee: number | null;
  payment_status: string | null;
}

export const getNeedRescueTrackings = async (): Promise<NeedRescueItem[]> => {
  const result = await apiFetch('/tracking/need-rescue', { method: 'GET' });
  if (result?.data && Array.isArray(result.data)) return result.data;
  return [];
};

export const getActiveMechanics = async (): Promise<ActiveMechanicItem[]> => {
  const result = await apiFetch('/tracking/active-mechanics', { method: 'GET' });
  if (result?.data && Array.isArray(result.data)) return result.data;
  return [];
};

export const getActiveJobs = async (): Promise<ActiveJobItem[]> => {
  const result = await apiFetch('/tracking/active-jobs', { method: 'GET' });
  if (result?.data && Array.isArray(result.data)) return result.data;
  return [];
};

export const getRecentRescues = async (limit: number = 50): Promise<RecentRescueItem[]> => {
  const result = await apiFetch(`/tracking/recent-rescues?limit=${limit}`, { method: 'GET' });
  if (result?.data && Array.isArray(result.data)) return result.data;
  return [];
};

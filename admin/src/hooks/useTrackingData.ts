import { useState, useCallback } from 'react';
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

export interface TrackingData {
  needRescueList: NeedRescueItem[];
  activeJobs: ActiveJobItem[];
  mechanics: ActiveMechanicItem[];
  recentRescues: RecentRescueItem[];
  loading: boolean;
  error: string | null;
}

export interface TrackingDataActions {
  fetchAll: () => Promise<void>;
  setNeedRescueList: React.Dispatch<React.SetStateAction<NeedRescueItem[]>>;
  setActiveJobs: React.Dispatch<React.SetStateAction<ActiveJobItem[]>>;
  setError: React.Dispatch<React.SetStateAction<string | null>>;
}

export function useTrackingData(): TrackingData & TrackingDataActions {
  const [needRescueList, setNeedRescueList] = useState<NeedRescueItem[]>([]);
  const [activeJobs,     setActiveJobs]     = useState<ActiveJobItem[]>([]);
  const [mechanics,      setMechanics]      = useState<ActiveMechanicItem[]>([]);
  const [recentRescues,  setRecentRescues]  = useState<RecentRescueItem[]>([]);
  const [loading,        setLoading]        = useState(true);
  const [error,          setError]          = useState<string | null>(null);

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

  return {
    needRescueList,
    activeJobs,
    mechanics,
    recentRescues,
    loading,
    error,
    fetchAll,
    setNeedRescueList,
    setActiveJobs,
    setError,
  };
}
import { useState, useEffect } from "react";
import { companyLocation } from "../../../types/tracking.interface";
import { getCompanyLocationService } from "../../../services/trackingService";

export const useCompanyLocation = () => {
  const [location, setLocation] = useState<companyLocation | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const fetchLocation = async () => {
    setLoading(true);
    setError(null);

    try {
      const data = await getCompanyLocationService();
      setLocation(data);
    } catch (err: any) {
      setError(err.message || "Failed to fetch company location");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLocation();
  }, []);

  return { location, loading, error, refetch: fetchLocation };
};





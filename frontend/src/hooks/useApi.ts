import { useState } from 'react';
import axiosClient from '../api/axiosClient';

export function useApi<T>(endpoint: string) {
  const [data, setData] = useState<T[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await axiosClient.get<T[]>(endpoint);
      setData(res.data);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  // autres méthodes create/update/delete si besoin...

  return { data, loading, error, fetchData };
}

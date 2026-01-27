import { useState, useEffect } from 'react';
import { api } from '@/services/api';

interface EarlyBirdStatus {
  isActive: boolean;
  remainingSlots: number;
  totalSlots: number;
}

export function useEarlyBirdStatus() {
  const [status, setStatus] = useState<EarlyBirdStatus | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStatus = async () => {
      try {
        const response = await api.get<EarlyBirdStatus>('/auth/early-bird-status');
        setStatus(response.data);
      } catch (error) {
        console.error('Failed to fetch early bird status:', error);
        setStatus({ isActive: false, remainingSlots: 0, totalSlots: 50 });
      } finally {
        setLoading(false);
      }
    };

    fetchStatus();
  }, []);

  return { status, loading };
}

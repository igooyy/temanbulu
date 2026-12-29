import { useCallback, useEffect, useState } from 'react';
import { fetchStats, hasSupabaseConfig } from '../lib/supabase';

export function useStats() {
  const [stats, setStats] = useState({ waitingCount: 0, adoptedCount: 0 });
  const [loading, setLoading] = useState(hasSupabaseConfig);

  const refresh = useCallback(async () => {
    if (!hasSupabaseConfig) {
      setLoading(false);
      return;
    }
    try {
      const next = await fetchStats();
      setStats(next);
    } catch {
      // Non-blocking: stats stay at previous values if count request fails
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { ...stats, loading, refreshStats: refresh };
}

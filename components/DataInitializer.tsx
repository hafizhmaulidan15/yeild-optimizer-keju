'use client';

import { useEffect } from 'react';
import { useStore } from '@/lib/store';

export function DataInitializer() {
  const fetchBatches = useStore(state => state.fetchBatches);

  useEffect(() => {
    fetchBatches();
  }, [fetchBatches]);

  return null;
}

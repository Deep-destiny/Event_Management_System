import { useCallback, useEffect, useState } from 'react';
import { getErrorMessage } from '../api/client';
import { listEventsApi, searchEventsApi } from '../api/events.api';
import { EventItem, EventSearchParams } from '../types';

export function useEvents() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeFilters, setActiveFilters] = useState<EventSearchParams>({});

  const fetchEvents = useCallback(async (filters: EventSearchParams = {}) => {
    setLoading(true);
    setError('');
    try {
      const hasAnyFilter = Object.values(filters).some((v) => v && v.trim() !== '');
      const data = hasAnyFilter ? await searchEventsApi(filters) : await listEventsApi();
      setEvents(data);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load events'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchEvents(activeFilters);
  }, [fetchEvents, activeFilters]);

  const applyFilters = useCallback((filters: EventSearchParams) => {
    setActiveFilters(filters);
  }, []);

  const refresh = useCallback(() => {
    void fetchEvents(activeFilters);
  }, [fetchEvents, activeFilters]);

  return {
    events,
    loading,
    error,
    activeFilters,
    applyFilters,
    refresh,
  };
}

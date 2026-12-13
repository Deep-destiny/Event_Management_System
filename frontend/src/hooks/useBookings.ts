import { useCallback, useEffect, useState } from 'react';
import { cancelBookingApi, getMyBookingsApi } from '../api/bookings.api';
import { getErrorMessage } from '../api/client';
import { BookingItem } from '../types';

export function useBookings() {
  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchBookings = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getMyBookingsApi();
      setBookings(data);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load your bookings'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchBookings();
  }, [fetchBookings]);

  const cancelBooking = useCallback(async (bookingId: string) => {
    const updated = await cancelBookingApi(bookingId);
    setBookings((prev) =>
      prev.map((item) => (item.id === bookingId ? { ...item, status: updated.status } : item)),
    );
  }, []);

  return {
    bookings,
    loading,
    error,
    cancelBooking,
    refresh: fetchBookings,
  };
}

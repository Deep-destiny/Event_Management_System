import { BookingItem } from '../types';
import { apiClient } from './client';

export async function getMyBookingsApi(): Promise<BookingItem[]> {
  const { data } = await apiClient.get<BookingItem[]>('/bookings/me');
  return data;
}

export async function cancelBookingApi(bookingId: string): Promise<BookingItem> {
  const { data } = await apiClient.post<BookingItem>(`/bookings/${bookingId}/cancel`);
  return data;
}

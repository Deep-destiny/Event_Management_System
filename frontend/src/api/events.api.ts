import { BookingItem, EventItem, EventSearchParams } from '../types';
import { apiClient } from './client';

export interface EventMutationPayload {
  code: string;
  name: string;
  venue: string;
  category: string;
  startsAt: string;
  price: number;
  seatsAvailable: number;
}

export async function listEventsApi(): Promise<EventItem[]> {
  const { data } = await apiClient.get<EventItem[]>('/events');
  return data;
}

export async function searchEventsApi(params: EventSearchParams): Promise<EventItem[]> {
  const cleanParams: Record<string, string> = {};
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && String(value).trim() !== '') {
      cleanParams[key] = String(value).trim();
    }
  }
  const { data } = await apiClient.get<EventItem[]>('/events/search', { params: cleanParams });
  return data;
}

export async function createEventApi(payload: EventMutationPayload): Promise<EventItem> {
  const { data } = await apiClient.post<EventItem>('/events', payload);
  return data;
}

export async function updateEventApi(
  id: string,
  payload: Partial<EventMutationPayload>,
): Promise<EventItem> {
  const { data } = await apiClient.put<EventItem>(`/events/${id}`, payload);
  return data;
}

export async function deleteEventApi(id: string): Promise<void> {
  await apiClient.delete(`/events/${id}`);
}

export async function addSeatsApi(id: string, seats: number): Promise<EventItem> {
  const { data } = await apiClient.post<EventItem>(`/events/${id}/add-seats`, { seats });
  return data;
}

export async function bookTicketsApi(id: string, tickets: number): Promise<BookingItem> {
  const { data } = await apiClient.post<BookingItem>(`/events/${id}/book`, { tickets });
  return data;
}

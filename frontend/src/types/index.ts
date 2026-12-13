export type UserRole = 'user' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface EventItem {
  id: string;
  code: string;
  name: string;
  venue: string;
  category: string;
  startsAt: string;
  price: number;
  seatsAvailable: number;
  /** Tickets held by confirmed bookings; the API sends it on event listings. */
  ticketsSold?: number;
}

export interface EventSearchParams {
  name?: string;
  venue?: string;
  category?: string;
  fromDate?: string;
  toDate?: string;
  minPrice?: string;
  maxPrice?: string;
}

export interface BookingItem {
  id: string;
  userId: string;
  eventId: string;
  tickets: number;
  totalPrice: number;
  bookedAt: string;
  status: 'confirmed' | 'cancelled';
  event?: {
    id: string;
    code: string;
    name: string;
    venue: string;
    category: string;
    startsAt: string;
    price: number;
    isDeleted: boolean;
  };
}

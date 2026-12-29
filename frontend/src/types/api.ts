export type Role = "student" | "staff";
export type BookingStatus = "pending" | "confirmed" | "completed";

export interface User {
  id: string;
  username: string;
  role: Role;
}

export interface Resource {
  id: string;
  name: string;
  description: string;
  location: string;
  capacity: number;
  amenities: string[];
  /** Free at the moment. Only sent by the room endpoints, not with a booking's room. */
  available?: boolean;
}

export interface Booking {
  id: string;
  startTime: string;
  endTime: string;
  status: BookingStatus;
  resource: Resource | null;
}

export interface StaffBooking extends Booking {
  user: User | null;
}

export interface Paginated<T> {
  data: T[];
  meta: { page: number; limit: number; total: number; totalPages: number };
}

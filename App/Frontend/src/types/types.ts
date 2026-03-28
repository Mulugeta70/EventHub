export type Role = "attendee" | "organizer";

export interface User {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
  company?: string;
  website?: string;
  user_type: Role;
}

export interface LocationDetail {
  id: number;
  title: string;
  address: string;
  city: string;
  state: string;
  zipcode: string;
}

export interface EventItem {
  id: string;
  title: string;
  description: string;
  datetime: string;
  location_detail: LocationDetail | null;
  capacity: number;
  organizer_id: number;
}

export interface Ticket {
  id: string;
  event_id: string;
  user_id: number;
  purchased_at?: string;
}
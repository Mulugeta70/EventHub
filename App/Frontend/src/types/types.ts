export type Role = "attendee" | "organizer";

export interface User {
  created_at: string | number | Date;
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
  category: string;
  location_detail: LocationDetail | null;
  capacity: number;
  remaining_capacity: number;
  organizer_id: number;
  price?: number;       
  is_free?: boolean;
  organizer_detail?: {
    id: string;
    first_name: string;
    last_name: string;
    email: string;
    company?: string;
    website?: string;
    user_type?: string;
  };  
}

export interface Ticket {
  ticket_id: number;
  event: number;
  user: string;
  created_at?: string;
}


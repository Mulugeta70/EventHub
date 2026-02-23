export type Role = "user" | "organizer";

export interface User {
  id: string;
  name: string;
  email: string;
  password: string;
  role: Role;
}

export interface EventItem {
  id: string;
  title: string;
  description: string;
  date: string;       
  location: string;
  capacity: number;
  organizerId: string;
  registeredUsers: string[];
}
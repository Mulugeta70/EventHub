import { createContext } from "react";
import type { User } from "../types/types";

export interface AuthContextType {
  currentUser: User | null;

  login: (
    email: string,
    password: string
  ) => Promise<{ ok: boolean; message?: string }>;

  register: (data: {
    first_name: string;
    last_name: string;
    email: string;
    password: string;
    user_type: "attendee" | "organizer";
    company?: string;
    website?: string;
  }) => Promise<{ ok: boolean; message?: string }>;

  logout: () => void;
}

export const AuthContext = createContext<AuthContextType | null>(null);

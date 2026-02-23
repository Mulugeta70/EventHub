import { createContext } from "react";
import type { User } from "../types/types";

export type AuthState = {
  currentUser: User | null;
  register: (u: User) => { ok: boolean; message?: string };
  login: (email: string, password: string) => { ok: boolean; message?: string };
  logout: () => void;
};

export const AuthContext = createContext<AuthState | undefined>(undefined);
import { useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { AuthContext } from "./AuthContext";
import type { User } from "../types/types";
import {
  loginUser,
  registerUser,
  getProfile,
  logoutUser,
} from "../api/api";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadUser() {
      try {
        const profile = await getProfile();
        setCurrentUser(profile);
      } catch {
        setCurrentUser(null);
      } finally {
        setLoading(false);
      }
    }
    loadUser();
  }, []);

  const register = async (data: {
    first_name: string;
    last_name: string;
    email: string;
    password: string;
    user_type: "attendee" | "organizer";
    company?: string;
    website?: string;
  }) => {
    try {
      await registerUser(data);
      return { ok: true };
    } catch (err: any) {
      return {
        ok: false,
        message: err.message || "Registration failed",
      };
    }
  };

  const login = async (email: string, password: string) => {
    try {
      await loginUser(email, password);
      const profile = await getProfile();
      setCurrentUser(profile);
      return { ok: true };
    } catch (err: any) {
      return {
        ok: false,
        message: err.message || "Login failed",
      };
    }
  };

  const logout = async () => {
    await logoutUser();
    setCurrentUser(null);
  };

  const value = useMemo(
    () => ({
      currentUser,
      register,
      login,
      logout,
    }),
    [currentUser]
  );

  if (loading) {
    return null;
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}
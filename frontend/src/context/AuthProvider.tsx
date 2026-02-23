import { useMemo, useState } from "react";
import type { ReactNode } from "react";
import { AuthContext } from "./AuthContext";
import type { User } from "../types/types";

const LS_USERS = "eh_users_v1";
const LS_CURRENT = "eh_currentUser_v1";

function readUsers(): User[] {
  return JSON.parse(localStorage.getItem(LS_USERS) || "[]");
}

function writeUsers(users: User[]) {
  localStorage.setItem(LS_USERS, JSON.stringify(users));
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [currentUser, setCurrentUser] = useState<User | null>(() =>
    JSON.parse(localStorage.getItem(LS_CURRENT) || "null")
  );

  const register = (u: User) => {
    const users = readUsers();
    const exists = users.some(
      (x) => x.email.toLowerCase() === u.email.toLowerCase()
    );
    if (exists) return { ok: false, message: "Email already exists." };

    users.push(u);
    writeUsers(users);
    return { ok: true };
  };

  const login = (email: string, password: string) => {
    const users = readUsers();
    const found = users.find(
      (u) =>
        u.email.toLowerCase() === email.toLowerCase() &&
        u.password === password
    );

    if (!found) return { ok: false, message: "Invalid credentials." };

    setCurrentUser(found);
    localStorage.setItem(LS_CURRENT, JSON.stringify(found));
    return { ok: true };
  };

  const logout = () => {
    setCurrentUser(null);
    localStorage.removeItem(LS_CURRENT);
  };

  const value = useMemo(
    () => ({ currentUser, register, login, logout }),
    [currentUser]
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}
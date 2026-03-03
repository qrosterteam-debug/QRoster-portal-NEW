import React, { createContext, useContext, useState, useEffect, useMemo, ReactNode } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { students } from "@/data/students";

export type UserRole = "teacher" | "student";

export interface AuthUser {
  role: UserRole;
  name: string;
  username: string;
  studentId?: string;
}

interface AuthContextValue {
  user: AuthUser | null;
  isLoading: boolean;
  login: (username: string, password: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
}

const TEACHER_CREDENTIALS = {
  username: "teacher",
  password: "deped2024",
  name: "Class Adviser",
};

const AUTH_KEY = "@auth_user";

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    AsyncStorage.getItem(AUTH_KEY)
      .then((val) => {
        if (val) setUser(JSON.parse(val));
      })
      .finally(() => setIsLoading(false));
  }, []);

  const login = async (username: string, password: string) => {
    const trimmedUsername = username.trim().toLowerCase();
    const trimmedPassword = password.trim();

    if (
      trimmedUsername === TEACHER_CREDENTIALS.username &&
      trimmedPassword === TEACHER_CREDENTIALS.password
    ) {
      const authUser: AuthUser = {
        role: "teacher",
        name: TEACHER_CREDENTIALS.name,
        username: TEACHER_CREDENTIALS.username,
      };
      await AsyncStorage.setItem(AUTH_KEY, JSON.stringify(authUser));
      setUser(authUser);
      return { success: true };
    }

    const upperUsername = username.trim().toUpperCase();
    const upperPassword = password.trim().toUpperCase();
    const student = students.find((s) => s.studentId.toUpperCase() === upperUsername);

    if (student) {
      const lastName = student.name.split(",")[0].trim().toUpperCase();
      if (upperPassword === lastName) {
        const authUser: AuthUser = {
          role: "student",
          name: student.name,
          username: student.studentId,
          studentId: student.studentId,
        };
        await AsyncStorage.setItem(AUTH_KEY, JSON.stringify(authUser));
        setUser(authUser);
        return { success: true };
      }
      return { success: false, error: "Incorrect password. Use your last name." };
    }

    return { success: false, error: "Invalid credentials. Check your username or ID." };
  };

  const logout = async () => {
    await AsyncStorage.removeItem(AUTH_KEY);
    setUser(null);
  };

  const value = useMemo(() => ({ user, isLoading, login, logout }), [user, isLoading]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}

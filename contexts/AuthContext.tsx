import React, { createContext, useContext, useState, useEffect, useMemo, ReactNode } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { students } from "@/data/students";

export type UserRole = "teacher" | "student" | "admin";

export interface AuthUser {
  role: UserRole;
  name: string;
  username: string;
  studentId?: string;
}

export interface StoredUser {
  username: string;
  password: string;
  role: UserRole;
  name: string;
  studentId?: string;
  createdAt?: string;
}

interface AuthContextValue {
  user: AuthUser | null;
  isLoading: boolean;
  login: (username: string, password: string) => Promise<{ success: boolean; error?: string }>;
  adminLogin: (password: string) => Promise<{ success: boolean; error?: string }>;
  registerTeacher: (name: string, username: string, password: string, adminCode: string) => Promise<{ success: boolean; error?: string }>;
  registerStudent: (studentId: string, password: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  getAllUsers: () => Promise<StoredUser[]>;
  deleteUser: (username: string) => Promise<{ success: boolean; error?: string }>;
  resetUserPassword: (username: string, newPassword: string) => Promise<{ success: boolean; error?: string }>;
  getAttendanceRecords: () => Promise<Record<string, Record<string, string>>>;
  clearAttendanceRecords: () => Promise<void>;
}

export const TEACHER_ADMIN_CODE = "DEPED2025";
export const ADMIN_PASSWORD = "admin2025";

const USERS_KEY = "@users_db";
const AUTH_KEY = "@auth_user";
const ATTENDANCE_KEY = "@attendance_records";

const DEFAULT_TEACHER: StoredUser = {
  username: "teacher",
  password: "deped2024",
  role: "teacher",
  name: "Class Adviser",
  createdAt: "2025-01-01",
};

export async function getUsers(): Promise<StoredUser[]> {
  const raw = await AsyncStorage.getItem(USERS_KEY);
  if (!raw) return [DEFAULT_TEACHER];
  const parsed: StoredUser[] = JSON.parse(raw);
  const hasDefault = parsed.some((u) => u.username === DEFAULT_TEACHER.username);
  if (!hasDefault) return [DEFAULT_TEACHER, ...parsed];
  return parsed;
}

export async function saveUsers(users: StoredUser[]): Promise<void> {
  await AsyncStorage.setItem(USERS_KEY, JSON.stringify(users));
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    AsyncStorage.getItem(AUTH_KEY)
      .then((val) => { if (val) setUser(JSON.parse(val)); })
      .finally(() => setIsLoading(false));
  }, []);

  const adminLogin = async (password: string) => {
    if (password.trim() !== ADMIN_PASSWORD) {
      return { success: false, error: "Incorrect admin password." };
    }
    const authUser: AuthUser = { role: "admin", name: "System Administrator", username: "admin" };
    await AsyncStorage.setItem(AUTH_KEY, JSON.stringify(authUser));
    setUser(authUser);
    return { success: true };
  };

  const login = async (username: string, password: string) => {
    const users = await getUsers();
    const uName = username.trim().toLowerCase();
    const uPass = password.trim();

    const matched = users.find(
      (u) => u.username.toLowerCase() === uName ||
        (u.role === "student" && u.studentId?.toLowerCase() === uName)
    );

    if (matched) {
      const passwordOk = matched.password === uPass || matched.password.toUpperCase() === uPass.toUpperCase();
      if (!passwordOk) return { success: false, error: "Incorrect password. Please try again." };
      const authUser: AuthUser = { role: matched.role, name: matched.name, username: matched.username, studentId: matched.studentId };
      await AsyncStorage.setItem(AUTH_KEY, JSON.stringify(authUser));
      setUser(authUser);
      return { success: true };
    }

    const sId = username.trim().toUpperCase();
    const student = students.find((s) => s.studentId.toUpperCase() === sId);
    if (student) {
      const lastName = student.name.split(",")[0].trim().toUpperCase();
      if (uPass.toUpperCase() === lastName) {
        const authUser: AuthUser = { role: "student", name: student.name, username: student.studentId, studentId: student.studentId };
        await AsyncStorage.setItem(AUTH_KEY, JSON.stringify(authUser));
        setUser(authUser);
        return { success: true };
      }
      return { success: false, error: "Incorrect password. Use your registered password, or last name if not registered." };
    }

    return { success: false, error: "No account found. Check your username/ID or create an account." };
  };

  const registerTeacher = async (name: string, username: string, password: string, adminCode: string) => {
    if (adminCode.trim() !== TEACHER_ADMIN_CODE) {
      return { success: false, error: "Invalid teacher registration code. Contact your school admin." };
    }
    const users = await getUsers();
    const uName = username.trim().toLowerCase();
    if (users.some((u) => u.username.toLowerCase() === uName)) {
      return { success: false, error: "That username is already taken. Choose another." };
    }
    const newUser: StoredUser = { username: uName, password: password.trim(), role: "teacher", name: name.trim(), createdAt: new Date().toISOString().split("T")[0] };
    await saveUsers([...users, newUser]);
    const authUser: AuthUser = { role: "teacher", name: newUser.name, username: newUser.username };
    await AsyncStorage.setItem(AUTH_KEY, JSON.stringify(authUser));
    setUser(authUser);
    return { success: true };
  };

  const registerStudent = async (studentId: string, password: string) => {
    const sId = studentId.trim().toUpperCase();
    const student = students.find((s) => s.studentId.toUpperCase() === sId);
    if (!student) return { success: false, error: "Student ID not found in the 12-Nickel class list." };
    const users = await getUsers();
    if (users.some((u) => u.role === "student" && u.studentId?.toUpperCase() === sId)) {
      return { success: false, error: "This Student ID already has a registered account." };
    }
    if (password.trim().length < 4) return { success: false, error: "Password must be at least 4 characters." };
    const newUser: StoredUser = { username: student.studentId.toLowerCase(), password: password.trim(), role: "student", name: student.name, studentId: student.studentId, createdAt: new Date().toISOString().split("T")[0] };
    await saveUsers([...users, newUser]);
    const authUser: AuthUser = { role: "student", name: student.name, username: student.studentId, studentId: student.studentId };
    await AsyncStorage.setItem(AUTH_KEY, JSON.stringify(authUser));
    setUser(authUser);
    return { success: true };
  };

  const logout = async () => {
    await AsyncStorage.removeItem(AUTH_KEY);
    setUser(null);
  };

  const getAllUsers = async () => getUsers();

  const deleteUser = async (username: string) => {
    if (username === "admin") return { success: false, error: "Cannot delete admin account." };
    const users = await getUsers();
    const filtered = users.filter((u) => u.username !== username);
    if (filtered.length === users.length) return { success: false, error: "User not found." };
    await saveUsers(filtered);
    return { success: true };
  };

  const resetUserPassword = async (username: string, newPassword: string) => {
    if (newPassword.trim().length < 4) return { success: false, error: "Password must be at least 4 characters." };
    const users = await getUsers();
    const idx = users.findIndex((u) => u.username === username);
    if (idx === -1) return { success: false, error: "User not found." };
    users[idx] = { ...users[idx], password: newPassword.trim() };
    await saveUsers(users);
    return { success: true };
  };

  const getAttendanceRecords = async () => {
    const raw = await AsyncStorage.getItem(ATTENDANCE_KEY);
    return raw ? JSON.parse(raw) : {};
  };

  const clearAttendanceRecords = async () => {
    await AsyncStorage.removeItem(ATTENDANCE_KEY);
  };

  const value = useMemo(
    () => ({ user, isLoading, login, adminLogin, registerTeacher, registerStudent, logout, getAllUsers, deleteUser, resetUserPassword, getAttendanceRecords, clearAttendanceRecords }),
    [user, isLoading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}

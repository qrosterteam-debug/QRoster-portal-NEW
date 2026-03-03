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

interface StoredUser {
  username: string;
  password: string;
  role: UserRole;
  name: string;
  studentId?: string;
}

interface AuthContextValue {
  user: AuthUser | null;
  isLoading: boolean;
  login: (username: string, password: string) => Promise<{ success: boolean; error?: string }>;
  registerTeacher: (
    name: string,
    username: string,
    password: string,
    adminCode: string
  ) => Promise<{ success: boolean; error?: string }>;
  registerStudent: (
    studentId: string,
    password: string
  ) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
}

export const TEACHER_ADMIN_CODE = "DEPED2025";

const USERS_KEY = "@users_db";
const AUTH_KEY = "@auth_user";

const DEFAULT_TEACHER: StoredUser = {
  username: "teacher",
  password: "deped2024",
  role: "teacher",
  name: "Class Adviser",
};

async function getUsers(): Promise<StoredUser[]> {
  const raw = await AsyncStorage.getItem(USERS_KEY);
  if (!raw) return [DEFAULT_TEACHER];
  const parsed: StoredUser[] = JSON.parse(raw);
  const hasDefault = parsed.some((u) => u.username === DEFAULT_TEACHER.username);
  if (!hasDefault) return [DEFAULT_TEACHER, ...parsed];
  return parsed;
}

async function saveUsers(users: StoredUser[]): Promise<void> {
  await AsyncStorage.setItem(USERS_KEY, JSON.stringify(users));
}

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
    const users = await getUsers();
    const uName = username.trim().toLowerCase();
    const uPass = password.trim();

    const matched = users.find(
      (u) =>
        u.username.toLowerCase() === uName ||
        (u.role === "student" && u.studentId?.toLowerCase() === uName)
    );

    if (matched) {
      const passwordOk =
        matched.password === uPass ||
        matched.password.toUpperCase() === uPass.toUpperCase();
      if (!passwordOk) {
        return { success: false, error: "Incorrect password. Please try again." };
      }
      const authUser: AuthUser = {
        role: matched.role,
        name: matched.name,
        username: matched.username,
        studentId: matched.studentId,
      };
      await AsyncStorage.setItem(AUTH_KEY, JSON.stringify(authUser));
      setUser(authUser);
      return { success: true };
    }

    const sId = username.trim().toUpperCase();
    const student = students.find((s) => s.studentId.toUpperCase() === sId);
    if (student) {
      const lastName = student.name.split(",")[0].trim().toUpperCase();
      if (uPass.toUpperCase() === lastName) {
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
      return {
        success: false,
        error: "Incorrect password. Use your registered password, or use your last name if you haven't registered yet.",
      };
    }

    return { success: false, error: "No account found. Check your username/ID or create an account." };
  };

  const registerTeacher = async (
    name: string,
    username: string,
    password: string,
    adminCode: string
  ) => {
    if (adminCode.trim() !== TEACHER_ADMIN_CODE) {
      return { success: false, error: "Invalid teacher registration code. Contact your school admin." };
    }
    const users = await getUsers();
    const uName = username.trim().toLowerCase();
    const exists = users.some((u) => u.username.toLowerCase() === uName);
    if (exists) {
      return { success: false, error: "That username is already taken. Choose another." };
    }
    const newUser: StoredUser = {
      username: uName,
      password: password.trim(),
      role: "teacher",
      name: name.trim(),
    };
    await saveUsers([...users, newUser]);

    const authUser: AuthUser = { role: "teacher", name: newUser.name, username: newUser.username };
    await AsyncStorage.setItem(AUTH_KEY, JSON.stringify(authUser));
    setUser(authUser);
    return { success: true };
  };

  const registerStudent = async (studentId: string, password: string) => {
    const sId = studentId.trim().toUpperCase();
    const student = students.find((s) => s.studentId.toUpperCase() === sId);
    if (!student) {
      return { success: false, error: "Student ID not found in the 12-Nickel class list." };
    }

    const users = await getUsers();
    const alreadyRegistered = users.some(
      (u) => u.role === "student" && u.studentId?.toUpperCase() === sId
    );
    if (alreadyRegistered) {
      return { success: false, error: "This Student ID already has a registered account." };
    }

    if (password.trim().length < 4) {
      return { success: false, error: "Password must be at least 4 characters." };
    }

    const newUser: StoredUser = {
      username: student.studentId.toLowerCase(),
      password: password.trim(),
      role: "student",
      name: student.name,
      studentId: student.studentId,
    };
    await saveUsers([...users, newUser]);

    const authUser: AuthUser = {
      role: "student",
      name: student.name,
      username: student.studentId,
      studentId: student.studentId,
    };
    await AsyncStorage.setItem(AUTH_KEY, JSON.stringify(authUser));
    setUser(authUser);
    return { success: true };
  };

  const logout = async () => {
    await AsyncStorage.removeItem(AUTH_KEY);
    setUser(null);
  };

  const value = useMemo(
    () => ({ user, isLoading, login, registerTeacher, registerStudent, logout }),
    [user, isLoading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}

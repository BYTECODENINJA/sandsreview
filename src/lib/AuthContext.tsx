import React, { createContext, useContext, useEffect, useState } from "react";
import { UserProfile, UserRole } from "../types";
import ApiClient from "./apiClient";

interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
}

interface AuthContextType {
  user: User | null;
  profile: UserProfile | null;
  loading: boolean;
  isAdmin: boolean;
  isOfficer: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, name: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check for API tokens and restore session
    const token = localStorage.getItem("accessToken");
    if (token) {
      ApiClient.setTokens(token, localStorage.getItem("refreshToken") || "");
      // Fetch profile from API with a 3s timeout to avoid hanging UI
      ApiClient.getProfile(3000)
        .then((res: any) => {
          const userProfile: UserProfile = {
            uid: res.id,
            name: res.name,
            email: res.email,
            role: res.role.toLowerCase() as UserRole,
            assignedSiteId: res.assignedSiteId || undefined,
            assignedLocation: res.assignedLocation || undefined,
            phone: res.phone || undefined,
            avatarUrl: res.avatarUrl || undefined,
            isActive: res.isActive ?? true,
            forceReset: res.forceReset ?? false,
            createdAt: new Date(res.createdAt).getTime(),
          };
          setProfile(userProfile);
          setUser({
            id: res.id,
            email: res.email,
            name: res.name,
            role: res.role.toLowerCase() as UserRole,
          });
          setLoading(false);
        })
        .catch((err: any) => {
          // Only clear tokens if we know it's an auth error (401). 
          // ApiClient already handles token clearing if refresh fails.
          // Don't log out the user for a 500 or Network Error.
          if (err.message && err.message.includes('401')) {
            localStorage.removeItem("accessToken");
            localStorage.removeItem("refreshToken");
            ApiClient.clearTokens();
          }
          setLoading(false);
        });
    } else {
      setLoading(false);
    }
  }, []);

  const login = async (email: string, password: string) => {
    try {
      const res = await ApiClient.login(email, password);

      // Store tokens
      localStorage.setItem("accessToken", res.accessToken);
      localStorage.setItem("refreshToken", res.refreshToken);

      const userProfile: UserProfile = {
        uid: res.user.id,
        name: res.user.name,
        email: res.user.email,
        role: res.user.role.toLowerCase() as UserRole,
        assignedSiteId: res.user.assignedSiteId || undefined,
        assignedLocation: res.user.assignedLocation || undefined,
        forceReset: res.user.forceReset ?? false,
        createdAt: Date.now(),
      };

      setProfile(userProfile);
      setUser({
        id: res.user.id,
        email: res.user.email,
        name: res.user.name,
        role: res.user.role.toLowerCase() as UserRole,
      });
    } catch (error: any) {
      throw new Error(error.message || "Login failed");
    }
  };

  const register = async (email: string, password: string, name: string) => {
    try {
      const res = await ApiClient.register(email, password, name);

      // Store tokens
      localStorage.setItem("accessToken", res.accessToken);
      localStorage.setItem("refreshToken", res.refreshToken);

      const userProfile: UserProfile = {
        uid: res.user.id,
        name: res.user.name,
        email: res.user.email,
        role: res.user.role.toLowerCase() as UserRole,
        createdAt: Date.now(),
      };

      setProfile(userProfile);
      setUser({
        id: res.user.id,
        email: res.user.email,
        name: res.user.name,
        role: res.user.role.toLowerCase() as UserRole,
      });
    } catch (error: any) {
      throw new Error(error.message || "Registration failed");
    }
  };

  const logout = async () => {
    try {
      await ApiClient.logout();
    } catch {
      // Ignore logout errors
    } finally {
      localStorage.removeItem("accessToken");
      localStorage.removeItem("refreshToken");
      ApiClient.clearTokens();
      setUser(null);
      setProfile(null);
    }
  };

  const isAdmin = profile?.role === "admin";
  const isOfficer = profile?.role === "officer";

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        loading,
        isAdmin,
        isOfficer,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}

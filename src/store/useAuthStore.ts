import { create } from "zustand";
import { api } from "@/lib/axios";
import type { AuthUser } from "@/types";

interface AuthState {
  user: AuthUser | null;
  status: "loading" | "authed" | "guest";
  fetchMe: () => Promise<void>;
  login: (email: string, password: string) => Promise<void>; // throws on a wrong password
  logout: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  status: "loading",

  fetchMe: async () => {
    try {
      const { data } = await api.get<AuthUser>("/auth/me");
      set({ user: data, status: "authed" });
    } catch {
      set({ user: null, status: "guest" });
    }
  },

  login: async (email, password) => {
    const { data } = await api.post<AuthUser>("/auth/login", { email, password });
    set({ user: data, status: "authed" });
  },

  logout: async () => {
    try {
      await api.post("/auth/logout");
    } finally {
      // a full page load also wipes everything the app kept in memory (employees, reports...)
      window.location.assign("/login");
    }
  },
}));
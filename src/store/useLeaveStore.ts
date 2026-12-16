import { create } from "zustand";
import { api, getErrorMessage } from "@/lib/axios";
import type { Leave, LeaveStatus, SlackSyncResult } from "@/types";

export interface CreateLeaveInput {
  employee: string;
  startDate: string;
  endDate?: string;
  note?: string;
}
export interface UpdateLeaveInput {
  startDate: string;
  endDate: string;
  note?: string;
}

interface LeaveState {
  leaves: Leave[];
  loading: boolean;
  error: string | null;
  slackConfigured: boolean | null; // null = not checked yet
  fetchLeaves: () => Promise<void>;
  fetchSlackStatus: () => Promise<void>;
  syncSlack: () => Promise<SlackSyncResult>;
  createLeave: (input: CreateLeaveInput) => Promise<void>;
  updateLeave: (id: string, input: UpdateLeaveInput) => Promise<void>;
  setStatus: (id: string, status: LeaveStatus) => Promise<void>;
  deleteLeave: (id: string) => Promise<void>;
}

const newestFirst = (a: Leave, b: Leave) => b.startDate.localeCompare(a.startDate);

export const useLeaveStore = create<LeaveState>((set, get) => ({
  leaves: [],
  loading: false,
  error: null,
  slackConfigured: null,

  fetchLeaves: async () => {
    set({ loading: true, error: null });
    try {
      const { data } = await api.get<Leave[]>("/leaves");
      set({ leaves: data, loading: false });
    } catch (err) {
      set({ error: getErrorMessage(err), loading: false });
    }
  },

  fetchSlackStatus: async () => {
    try {
      const { data } = await api.get<{ configured: boolean }>("/leaves/slack/status");
      set({ slackConfigured: data.configured });
    } catch {
      set({ slackConfigured: false });
    }
  },

  // Throws on failure so the page can show a toast
  syncSlack: async () => {
    const { data } = await api.post<SlackSyncResult>("/leaves/slack/sync", {});
    await get().fetchLeaves();
    return data;
  },

  createLeave: async (input) => {
    const { data } = await api.post<Leave>("/leaves", input);
    set((s) => ({ leaves: [...s.leaves, data].sort(newestFirst) }));
  },

  updateLeave: async (id, input) => {
    const { data } = await api.put<Leave>(`/leaves/${id}`, input);
    set((s) => ({ leaves: s.leaves.map((l) => (l._id === id ? data : l)).sort(newestFirst) }));
  },

  setStatus: async (id, status) => {
    const { data } = await api.patch<Leave>(`/leaves/${id}/status`, { status });
    set((s) => ({ leaves: s.leaves.map((l) => (l._id === id ? data : l)) }));
  },

  deleteLeave: async (id) => {
    await api.delete(`/leaves/${id}`);
    set((s) => ({ leaves: s.leaves.filter((l) => l._id !== id) }));
  },
}));
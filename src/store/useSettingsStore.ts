import { create } from "zustand";
import { api, getErrorMessage } from "@/lib/axios";
import type { Rules, Settings } from "@/types";

interface SettingsState {
  settings: Settings | null;
  loading: boolean;
  error: string | null;
  fetchSettings: () => Promise<void>;
  saveSettings: (values: Rules) => Promise<void>;
  resetSettings: () => Promise<void>;
}

export const useSettingsStore = create<SettingsState>((set) => ({
  settings: null,
  loading: false,
  error: null,

  fetchSettings: async () => {
    set({ loading: true, error: null });
    try {
      const { data } = await api.get<Settings>("/settings");
      set({ settings: data, loading: false });
    } catch (err) {
      set({ error: getErrorMessage(err), loading: false });
    }
  },

  saveSettings: async (values) => {
    const { data } = await api.put<Settings>("/settings", values);
    set({ settings: data });
  },

  resetSettings: async () => {
    const { data } = await api.post<Settings>("/settings/reset");
    set({ settings: data });
  },
}));
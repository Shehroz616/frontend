import { create } from "zustand";
import { api, getErrorMessage } from "@/lib/axios";
import type { Employee } from "@/types";

interface EmployeeState {
  employees: Employee[];
  loading: boolean;
  error: string | null;
  fetchEmployees: () => Promise<void>;
  createEmployee: (data: FormData) => Promise<Employee>;
  updateEmployee: (id: string, data: FormData) => Promise<Employee>;
  deleteEmployee: (id: string) => Promise<void>;
}

const byName = (a: Employee, b: Employee) => a.name.localeCompare(b.name);

export const useEmployeeStore = create<EmployeeState>((set) => ({
  employees: [],
  loading: false,
  error: null,

  fetchEmployees: async () => {
    set({ loading: true, error: null });
    try {
      const { data } = await api.get<Employee[]>("/employees");
      set({ employees: data, loading: false });
    } catch (err) {
      set({ error: getErrorMessage(err), loading: false });
    }
  },

  // The form components catch errors from these and show a toast
  createEmployee: async (formData) => {
    const { data } = await api.post<Employee>("/employees", formData);
    set((s) => ({ employees: [...s.employees, data].sort(byName) }));
    return data;
  },

  updateEmployee: async (id, formData) => {
    const { data } = await api.put<Employee>(`/employees/${id}`, formData);
    set((s) => ({ employees: s.employees.map((e) => (e._id === id ? data : e)).sort(byName) }));
    return data;
  },

  deleteEmployee: async (id) => {
    await api.delete(`/employees/${id}`);
    set((s) => ({ employees: s.employees.filter((e) => e._id !== id) }));
  },
}));
import { create } from "zustand";
import { api, getErrorMessage } from "@/lib/axios";
import type { Report, ReportListItem, SendResult } from "@/types";

interface ReportState {
  reports: ReportListItem[];
  listLoading: boolean;
  listError: string | null;

  report: Report | null;
  reportLoading: boolean;
  reportError: string | null;

  fetchReports: () => Promise<void>;
  fetchReport: (id: string) => Promise<void>;
  uploadReport: (file: File) => Promise<Report>;
  deleteReport: (id: string) => Promise<void>;
  sendToEmployee: (reportId: string, employeeId: string) => Promise<SendResult>;
  recalculateReport: (id: string) => Promise<{ changedEmployees: number; emailsReset: number }>;
}

export const useReportStore = create<ReportState>((set) => ({
  reports: [],
  listLoading: false,
  listError: null,
  report: null,
  reportLoading: false,
  reportError: null,

  fetchReports: async () => {
    set({ listLoading: true, listError: null });
    try {
      const { data } = await api.get<ReportListItem[]>("/reports");
      set({ reports: data, listLoading: false });
    } catch (err) {
      set({ listError: getErrorMessage(err), listLoading: false });
    }
  },

  fetchReport: async (id) => {
    set({ reportLoading: true, reportError: null });
    try {
      const { data } = await api.get<Report>(`/reports/${id}`);
      set({ report: data, reportLoading: false });
    } catch (err) {
      set({ reportError: getErrorMessage(err), reportLoading: false });
    }
  },

  // Errors are thrown so the dropzone can show a toast
  uploadReport: async (file) => {
    const formData = new FormData();
    formData.append("file", file);
    const { data } = await api.post<Report>("/reports", formData);
    set({ report: data });
    return data;
  },

  deleteReport: async (id) => {
    await api.delete(`/reports/${id}`);
    set((s) => ({ reports: s.reports.filter((r) => r._id !== id) }));
  },

  // Sends ONE employee's email and updates that row locally
  sendToEmployee: async (reportId, employeeId) => {
    const { data } = await api.post<{ results: SendResult[] }>(`/reports/${reportId}/send-emails`, {
      employeeIds: [employeeId],
    });
    const result = data.results[0];
    if (!result) throw new Error("The server did not return a result");

    set((s) => {
      if (!s.report || s.report._id !== reportId) return s;
      return {
        report: {
          ...s.report,
          records: s.report.records.map((r) =>
            r.employee === employeeId
              ? {
                  ...r,
                  email:
                    result.status === "sent"
                      ? { status: "sent", sentAt: new Date().toISOString() }
                      : { status: "failed", error: result.error },
                }
              : r
          ),
        },
      };
    });
    return result;
  },
  recalculateReport: async (id) => {
    const { data } = await api.post<{ report: Report; changedEmployees: number; emailsReset: number }>(
      `/reports/${id}/recalculate`
    );
    set({ report: data.report });
    return { changedEmployees: data.changedEmployees, emailsReset: data.emailsReset };
  },
}));
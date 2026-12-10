import axios from "axios";

export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000";

export const api = axios.create({ baseURL: `${API_URL}/api` });

// Turns a stored path like "/uploads/employees/abc.jpg" into a full URL
export const fileUrl = (path?: string | null) => (path ? `${API_URL}${path}` : undefined);

// Pulls a readable message out of any error (backend validation errors included)
export function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as
      | { message?: string; errors?: { path: string; message: string }[] }
      | undefined;
    if (data?.errors?.length) {
      return data.errors.map((e) => (e.path ? `${e.path}: ${e.message}` : e.message)).join(", ");
    }
    if (data?.message) return data.message;
    if (error.code === "ERR_NETWORK") return "Cannot reach the server. Is the backend running?";
  }
  return error instanceof Error ? error.message : "Something went wrong";
}
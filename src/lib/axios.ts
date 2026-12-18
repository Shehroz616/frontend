import axios from "axios";

// In production the browser calls its own address and Vercel forwards /api to the backend.
// Locally it talks to the backend directly.
export const API_URL =
  process.env.NEXT_PUBLIC_API_URL ?? (process.env.NODE_ENV === "production" ? "" : "http://localhost:5000");

// withCredentials lets the browser send the sign-in cookie to the backend
export const api = axios.create({ baseURL: `${API_URL}/api`, withCredentials: true });

// The auth shell registers what should happen when the session ends
let onUnauthorized: (() => void) | null = null;
export const setUnauthorizedHandler = (fn: (() => void) | null) => {
  onUnauthorized = fn;
};

api.interceptors.response.use(
  (response) => response,
  (error) => {
    // a 401 anywhere except the sign-in form itself means the session has ended
    const url: string = error?.config?.url ?? "";
    if (axios.isAxiosError(error) && error.response?.status === 401 && !url.includes("/auth/login")) {
      onUnauthorized?.();
    }
    return Promise.reject(error);
  }
);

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
import axios from "axios";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API_BASE = `${BACKEND_URL}/api`;

const api = axios.create({
  baseURL: API_BASE,
  withCredentials: false,
});

// Attach Bearer token from localStorage as fallback when cookies are blocked
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("ll_token");
  if (token && !config.headers.Authorization) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Global 401 handling → clear token & redirect to login
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err?.response?.status === 401) {
      const url = err.config?.url || "";
      // Do not redirect on the /auth/me probe or the login call itself
      const isAuthProbe = url.includes("/auth/me") || url.includes("/auth/login");
      if (!isAuthProbe && typeof window !== "undefined") {
        localStorage.removeItem("ll_token");
        if (!window.location.pathname.startsWith("/login")) {
          window.location.href = "/login";
        }
      }
    }
    return Promise.reject(err);
  }
);

export function formatApiError(err) {
  const detail = err?.response?.data?.detail;
  if (!detail) return err?.message || "Something went wrong. Please try again.";
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail)) {
    return detail
      .map((e) => (e && typeof e.msg === "string" ? e.msg : null))
      .filter(Boolean)
      .join(" · ") || "Please check your inputs.";
  }
  if (typeof detail?.msg === "string") return detail.msg;
  return String(detail);
}

export default api;

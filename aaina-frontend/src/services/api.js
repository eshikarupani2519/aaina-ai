import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:8000/api",
  withCredentials: false,
  headers: { "Content-Type": "application/json" },
});

api.interceptors.request.use((config) => {
  try {
    const raw = sessionStorage.getItem("aaina_token");
    if (raw) {
      config.headers.Authorization = `Bearer ${raw}`;
    }
  } catch {
    // session storage unavailable; proceed unauthenticated
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    if (status === 401) {
      try {
        sessionStorage.removeItem("aaina_token");
      } catch {
        // ignore
      }
      error.friendlyMessage =
        "Your session has expired. Please sign in again to continue.";
    } else if (error?.request && !error?.response) {
      error.friendlyMessage =
        "Cannot reach the AAINA AI backend. Please make sure the server is running and try again.";
    } else if (!error.friendlyMessage) {
      error.friendlyMessage =
        error?.response?.data?.detail ||
        error?.response?.data?.message ||
        "Something went wrong while talking to the server.";
    }
    return Promise.reject(error);
  }
);

export const tokenStore = {
  get: () => {
    try {
      return sessionStorage.getItem("aaina_token");
    } catch {
      return null;
    }
  },
  set: (token) => {
    try {
      sessionStorage.setItem("aaina_token", token);
    } catch {
      // ignore
    }
  },
  clear: () => {
    try {
      sessionStorage.removeItem("aaina_token");
    } catch {
      // ignore
    }
  },
};

export default api;

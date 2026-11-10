import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "https://solesphere-tsuq.onrender.com/api",
  withCredentials: true,
  timeout: 6500,
});

api.interceptors.response.use(
  response => response,
  error => {
    const url = error.config?.url || "";
    const publicAuthRequest = /\/auth\/(?:me|login|register)$/.test(url);
    if (error.response?.status === 401 && !publicAuthRequest && typeof window !== "undefined") {
      window.dispatchEvent(new Event("solesphere:session-expired"));
    }
    return Promise.reject(error);
  },
);

export function messageFrom(error) {
  return error.response?.data?.message || error.message || "Something went wrong. Please try again.";
}

export default api;

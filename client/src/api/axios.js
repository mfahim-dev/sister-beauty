import axios from "axios";

// Determine base API URL for production (Vercel) vs local dev
const getBaseUrl = () => {
  const envUrl = import.meta.env.VITE_API_URL;
  if (envUrl && typeof envUrl === "string" && envUrl.startsWith("http")) {
    return envUrl.endsWith("/") ? envUrl.slice(0, -1) : envUrl;
  }
  return import.meta.env.PROD
    ? "https://sister-beauty-server.onrender.com/api"
    : "http://localhost:5000/api";
};

const api = axios.create({
  baseURL: getBaseUrl(),
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("adminToken");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export default api;

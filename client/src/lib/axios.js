import axios from "axios";
import useAuthStore from "../stores/authStore";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
  headers: {
    "Content-Type": "application/json",
  },
});

// Tự động đính kèm JWT từ Zustand Store
api.interceptors.request.use(
  (config) => {
    const token = useAuthStore.getState().token;

    console.log("API:", config.method?.toUpperCase(), config.url);
    console.log("JWT Token:", token ? "Đã tìm thấy" : "Không tìm thấy");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error),
);

// Xử lý lỗi API
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;

    console.error("API Error:", error.config?.url);
    console.error("Status:", status);
    console.error("Response:", error.response?.data);

    if (status === 401) {
      // Chỉ đăng xuất khi Backend thực sự trả về 401
      useAuthStore.getState().logout();

      if (!window.location.pathname.startsWith("/login")) {
        window.location.href = "/login";
      }
    }

    return Promise.reject(error);
  },
);

export default api;

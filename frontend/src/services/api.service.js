// src/services/api.service.js
import axios from "axios";

// Tạo một instance của Axios
const api = axios.create({
  // Đọc URL backend từ biến môi trường khi build.
  // - Có VITE_API_URL: dùng URL backend riêng (Vercel/Render...).
  // - Dev (Vite 3001): gọi backend localhost:3000.
  // - Production build serve bởi backend: gọi cùng origin (tunnel/domain).
  baseURL:
    import.meta.env.VITE_API_URL ||
    (import.meta.env.DEV ? "http://localhost:3000" : ""),
  headers: {
    "Content-Type": "application/json",
  },
});

// Gắn token vào headers nếu có
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Xử lý lỗi response (nếu muốn)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const url = error.config?.url || "";
    const isAuthRequest =
      url.includes("/login") || url.includes("/register");

    // Token hết hạn/không hợp lệ: xóa phiên và đưa về trang đăng nhập phù hợp.
    // Chỉ 401 (token sai/hết hạn) mới đăng xuất; 403 (không đủ quyền) chỉ báo lỗi.
    if (status === 401 && !isAuthRequest) {
      const hadToken = !!localStorage.getItem("token");
      localStorage.removeItem("token");
      localStorage.removeItem("user");

      if (hadToken) {
        const currentPath = window.location.pathname;
        const loginPath = currentPath.startsWith("/admin")
          ? "/login-admin"
          : "/login";

        if (currentPath !== loginPath) {
          window.location.href = loginPath;
        }
      }
    }

    return Promise.reject(error);
  }
);

export default api;

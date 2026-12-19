import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff, Mail, Lock, Loader2 } from "lucide-react";

import AuthLayout from "./AuthLayout";
import { loginAPI } from "../../services/authService";
import useAuthStore from "../../stores/authStore";

export default function LoginPage() {
  const navigate = useNavigate();

  // Lấy hàm login từ Zustand
  const login = useAuthStore((state) => state.login);

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Xử lý thay đổi input
  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  // Xử lý đăng nhập
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!form.email.trim() || !form.password) {
      setError("Vui lòng nhập email và mật khẩu!");
      return;
    }

    try {
      setLoading(true);

      // Gọi API đăng nhập
      const result = await loginAPI({
        email: form.email.trim(),
        password: form.password,
      });

      console.log("Kết quả đăng nhập:", result);

      // Lấy token và user từ Backend
      const { token, user } = result;

      if (!token || !user) {
        throw new Error("Dữ liệu đăng nhập không hợp lệ!");
      }

      // Kiểm tra hàm login
      if (typeof login !== "function") {
        throw new Error("Không tìm thấy hàm login trong Auth Store!");
      }

      // Lưu thông tin đăng nhập
      login(user, token);

      // Điều hướng theo vai trò
      switch (user.role) {
        case "ADMIN":
          navigate("/admin/dashboard", { replace: true });
          break;

        case "YOUTH":
          navigate("/youth/dashboard", { replace: true });
          break;

        case "TOURIST":
          navigate("/", { replace: true });
          break;

        default:
          throw new Error("Vai trò tài khoản không hợp lệ!");
      }
    } catch (err) {
      console.error("Lỗi đăng nhập:", err);

      setError(
        err.response?.data?.message || err.message || "Đăng nhập thất bại!",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Đăng nhập"
      subtitle="Vui lòng đăng nhập để tiếp tục sử dụng hệ thống."
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
            {error}
          </div>
        )}

        {/* Email */}
        <div>
          <label className="mb-2 block text-sm font-semibold text-gray-700">
            Email
          </label>

          <div className="relative">
            <Mail
              size={19}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              placeholder="Nhập địa chỉ email"
              autoComplete="email"
              className="w-full rounded-xl border border-gray-200 bg-gray-50 py-3.5 pl-12 pr-4 text-sm outline-none transition focus:border-emerald-600 focus:bg-white focus:ring-4 focus:ring-emerald-50"
            />
          </div>
        </div>

        {/* Mật khẩu */}
        <div>
          <label className="mb-2 block text-sm font-semibold text-gray-700">
            Mật khẩu
          </label>

          <div className="relative">
            <Lock
              size={19}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type={showPassword ? "text" : "password"}
              name="password"
              value={form.password}
              onChange={handleChange}
              placeholder="Nhập mật khẩu"
              autoComplete="current-password"
              className="w-full rounded-xl border border-gray-200 bg-gray-50 py-3.5 pl-12 pr-12 text-sm outline-none transition focus:border-emerald-600 focus:bg-white focus:ring-4 focus:ring-emerald-50"
            />

            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-emerald-700"
            >
              {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
            </button>
          </div>
        </div>

        {/* Nút đăng nhập */}
        <button
          type="submit"
          disabled={loading}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 py-3.5 text-sm font-semibold text-white shadow-lg shadow-emerald-700/20 transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading && <Loader2 size={19} className="animate-spin" />}

          {loading ? "Đang đăng nhập..." : "Đăng nhập"}
        </button>

        {/* Đăng ký */}
        <p className="text-center text-sm text-gray-500">
          Chưa có tài khoản?
          <Link
            to="/register"
            className="ml-1 font-semibold text-emerald-700 hover:underline"
          >
            Đăng ký ngay
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
}

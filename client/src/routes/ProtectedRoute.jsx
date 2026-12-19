import { Navigate, Outlet } from "react-router-dom";
import useAuthStore from "../stores/authStore";

export default function ProtectedRoute({ allowedRoles = [] }) {
  const user = useAuthStore((state) => state.user);
  const token = useAuthStore((state) => state.token);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  // Chưa đăng nhập
  if (!isAuthenticated || !token || !user) {
    return <Navigate to="/login" replace />;
  }

  // Không có quyền truy cập
  if (!allowedRoles.includes(user.role)) {
    if (user.role === "ADMIN") {
      return <Navigate to="/admin/dashboard" replace />;
    }

    if (user.role === "YOUTH") {
      return <Navigate to="/youth/dashboard" replace />;
    }

    return <Navigate to="/" replace />;
  }

  // Đủ quyền thì hiển thị trang con
  return <Outlet />;
}

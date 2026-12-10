import { Navigate, Outlet } from "react-router-dom";
import useAuthStore from "../stores/authStore";

export default function ProtectedRoute({ allowedRoles = [] }) {
  const token = useAuthStore((state) => state.token);
  const user = useAuthStore((state) => state.user);

  // Chưa đăng nhập
  if (!token || !user) {
    return <Navigate to="/login" replace />;
  }

  const role = String(user.role || "").toUpperCase();

  // Không đúng quyền truy cập
  if (!allowedRoles.includes(role)) {
    if (role === "ADMIN") {
      return <Navigate to="/admin/dashboard" replace />;
    }

    if (role === "YOUTH") {
      return <Navigate to="/youth/dashboard" replace />;
    }

    if (role === "TOURIST") {
      return <Navigate to="/" replace />;
    }

    return <Navigate to="/login" replace />;
  }

  // Cho phép hiển thị route con
  return <Outlet />;
}

import { Navigate, Route, Routes } from "react-router-dom";

// Các trang xác thực
import LoginPage from "../pages/auth/LoginPage";
import RegisterPage from "../pages/auth/RegisterPage";

// Kiểm tra đăng nhập và phân quyền
import ProtectedRoute from "./ProtectedRoute";

// Layout TOURIST
import HomePage from "../pages/tourist/HomePage";
import TouristLayout from "../pages/tourist/TouristLayout";

// Các trang ADMIN
import NotFound from "../pages/NotFound";
import AdminDashboard from "../pages/admin/AdminDashboard";
import AdminLayout from "../layouts/AdminLayout";
import UserManagement from "../pages/admin/UserManagement";
import CategoryManagement from "../pages/admin/CategoryManagement";
import DestinationManagement from "../pages/admin/DestinationManagement";

// Trang tổng quan YOUTH
function YouthDashboard() {
  return <h1>Trang quản lý dành cho thanh niên</h1>;
}

export default function AppRoutes() {
  return (
    <Routes>
      {/* ĐĂNG NHẬP, ĐĂNG KÝ */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      {/* TOURIST - KHÔNG BẮT BUỘC ĐĂNG NHẬP */}
      <Route element={<TouristLayout />}>
        <Route path="/" element={<HomePage />} />
      </Route>

      {/* ADMIN - CHỈ ADMIN ĐƯỢC TRUY CẬP */}
      <Route
        path="/admin"
        element={<ProtectedRoute allowedRoles={["ADMIN"]} />}
      >
        <Route element={<AdminLayout />}>
          {/* Trang tổng quan */}
          <Route index element={<Navigate to="dashboard" replace />} />

          <Route path="dashboard" element={<AdminDashboard />} />

          {/* Quản lý tài khoản */}
          <Route path="users" element={<UserManagement />} />

          {/* Quản lý danh mục */}
          <Route path="categories" element={<CategoryManagement />} />

          {/* Quản lý địa điểm du lịch */}
          <Route path="destinations" element={<DestinationManagement />} />
        </Route>
      </Route>

      {/* YOUTH - CHỈ THANH NIÊN ĐƯỢC TRUY CẬP */}
      <Route
        path="/youth/dashboard"
        element={
          <ProtectedRoute allowedRoles={["YOUTH"]}>
            <YouthDashboard />
          </ProtectedRoute>
        }
      />

      {/* TRANG KHÔNG TÌM THẤY */}
      <Route path="/404" element={<NotFound />} />

      <Route path="*" element={<Navigate to="/404" replace />} />
    </Routes>
  );
}

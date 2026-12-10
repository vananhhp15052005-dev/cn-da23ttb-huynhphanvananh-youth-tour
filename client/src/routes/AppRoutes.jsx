import { Navigate, Route, Routes } from "react-router-dom";

import LoginPage from "../pages/auth/LoginPage";
import RegisterPage from "../pages/auth/RegisterPage";

import ProtectedRoute from "./ProtectedRoute";

import HomePage from "../pages/tourist/HomePage";
import TouristLayout from "../pages/tourist/TouristLayout";

import NotFound from "../pages/NotFound";

function AdminDashboard() {
  return <h1>Trang quản trị ADMIN</h1>;
}

function YouthDashboard() {
  return <h1>Trang quản lý dành cho thanh niên</h1>;
}

export default function AppRoutes() {
  return (
    <Routes>
      {/* Đăng nhập, đăng ký */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      {/* TOURIST */}
      <Route element={<ProtectedRoute allowedRoles={["TOURIST"]} />}>
        <Route element={<TouristLayout />}>
          <Route path="/" element={<HomePage />} />
        </Route>
      </Route>

      {/* ADMIN */}
      <Route element={<ProtectedRoute allowedRoles={["ADMIN"]} />}>
        <Route path="/admin/dashboard" element={<AdminDashboard />} />
      </Route>

      {/* YOUTH */}
      <Route element={<ProtectedRoute allowedRoles={["YOUTH"]} />}>
        <Route path="/youth/dashboard" element={<YouthDashboard />} />
      </Route>

      {/* Trang không tìm thấy */}
      <Route path="/404" element={<NotFound />} />
      <Route path="*" element={<Navigate to="/404" replace />} />
    </Routes>
  );
}

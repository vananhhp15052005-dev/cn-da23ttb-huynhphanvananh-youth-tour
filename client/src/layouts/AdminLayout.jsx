import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  Tags,
  MapPin,
  CalendarDays,
  BookOpen,
  Package,
  BriefcaseBusiness,
  MessageSquare,
  Menu,
  X,
  LogOut,
  Map,
} from "lucide-react";

import useAuthStore from "../stores/authStore";

const menuItems = [
  {
    title: "Tổng quan",
    path: "/admin/dashboard",
    icon: LayoutDashboard,
  },
  {
    title: "Quản lý tài khoản",
    path: "/admin/users",
    icon: Users,
  },
  {
    title: "Quản lý danh mục",
    path: "/admin/categories",
    icon: Tags,
  },
  {
    title: "Quản lý địa điểm",
    path: "/admin/destinations",
    icon: MapPin,
  },
  {
    title: "Quản lý hoạt động",
    path: "/admin/activities",
    icon: CalendarDays,
  },
  {
    title: "Quản lý văn hóa",
    path: "/admin/culture",
    icon: BookOpen,
  },
  {
    title: "Quản lý sản phẩm",
    path: "/admin/products",
    icon: Package,
  },
  {
    title: "Quản lý dịch vụ",
    path: "/admin/services",
    icon: BriefcaseBusiness,
  },
  {
    title: "Quản lý đánh giá",
    path: "/admin/reviews",
    icon: MessageSquare,
  },
];

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();

  const user = useAuthStore((state) => state.user);

  const handleLogout = () => {
    useAuthStore.getState().logout?.();
    localStorage.removeItem("conchim-auth");
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Lớp nền khi mở sidebar trên điện thoại */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-slate-900 text-white transition-transform duration-300
        ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}
        lg:translate-x-0`}
      >
        {/* Logo */}
        <div className="flex h-20 items-center justify-between border-b border-slate-700 px-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500">
              <Map className="h-6 w-6 text-white" />
            </div>

            <div>
              <h1 className="text-lg font-bold">Du Lịch Cộng Đồng</h1>
              <p className="text-xs text-slate-400">Trang quản trị</p>
            </div>
          </div>

          <button onClick={() => setSidebarOpen(false)} className="lg:hidden">
            <X size={22} />
          </button>
        </div>

        {/* Menu */}
        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-5">
          <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
            Menu quản lý
          </p>

          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-lg px-3 py-3 text-sm transition-colors ${
                    isActive
                      ? "bg-emerald-600 font-semibold text-white"
                      : "text-slate-300 hover:bg-slate-800 hover:text-white"
                  }`
                }
              >
                <Icon size={19} />
                <span>{item.title}</span>
              </NavLink>
            );
          })}
        </nav>

        {/* Thông tin quản trị viên */}
        <div className="border-t border-slate-700 p-4">
          <div className="mb-4 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-600 font-bold">
              {user?.fullName?.charAt(0)?.toUpperCase() || "A"}
            </div>

            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">
                {user?.fullName || "Quản trị viên"}
              </p>
              <p className="text-xs text-slate-400">ADMIN</p>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-slate-300 transition hover:bg-red-500/10 hover:text-red-400"
          >
            <LogOut size={18} />
            Đăng xuất
          </button>
        </div>
      </aside>

      {/* Nội dung bên phải */}
      <div className="min-h-screen lg:ml-64">
        {/* Header */}
        <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-gray-200 bg-white px-5 shadow-sm md:px-8">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg p-2 text-gray-600 hover:bg-gray-100 lg:hidden"
            >
              <Menu size={23} />
            </button>

            <div>
              <h2 className="text-lg font-semibold text-gray-800">
                Hệ thống quản trị
              </h2>
              <p className="hidden text-xs text-gray-500 sm:block">
                Quản lý và phát triển du lịch cộng đồng
              </p>
            </div>
          </div>

          <div className="text-right">
            <p className="text-sm font-medium text-gray-700">
              Xin chào, {user?.fullName || "Admin"}
            </p>
            <p className="text-xs text-gray-500">Quản trị viên</p>
          </div>
        </header>

        {/* Nội dung từng trang */}
        <main className="p-5 md:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

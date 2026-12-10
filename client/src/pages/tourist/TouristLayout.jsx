import { useState } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";

import {
  Compass,
  MapPin,
  Menu,
  X,
  UserRound,
  LogOut,
  Mail,
  Phone,
} from "lucide-react";

import useAuthStore from "../../stores/authStore";

export default function TouristLayout() {
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);

  const navItems = [
    { name: "Trang chủ", path: "/" },
    { name: "Điểm đến", path: "/#destinations" },
    { name: "Hoạt động", path: "/#activities" },
    { name: "Văn hóa", path: "/#culture" },
    { name: "Sản phẩm", path: "/#products" },
    { name: "Dịch vụ", path: "/#services" },
  ];

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      {/* ================= NAVBAR ================= */}
      <header className="sticky top-0 z-50 bg-white border-b border-gray-100 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="h-20 flex items-center justify-between">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-emerald-600 flex items-center justify-center">
                <Compass className="w-7 h-7 text-white" />
              </div>

              <div>
                <h1 className="text-xl font-bold text-emerald-700">
                  Con Chim Tourism
                </h1>
                <p className="text-xs text-gray-500">
                  Khám phá du lịch cộng đồng
                </p>
              </div>
            </Link>

            {/* Navigation desktop */}
            <nav className="hidden lg:flex items-center gap-7">
              {navItems.map((item) => (
                <NavLink
                  key={item.name}
                  to={item.path}
                  end={item.path === "/"}
                  className={({ isActive }) =>
                    `text-sm font-medium transition-colors ${
                      isActive
                        ? "text-emerald-700"
                        : "text-gray-600 hover:text-emerald-600"
                    }`
                  }
                >
                  {item.name}
                </NavLink>
              ))}
            </nav>

            {/* User actions */}
            <div className="hidden lg:flex items-center gap-4">
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-full bg-emerald-100 flex items-center justify-center">
                  <UserRound className="w-5 h-5 text-emerald-700" />
                </div>

                <div className="max-w-32">
                  <p className="text-sm font-semibold text-gray-800 truncate">
                    {user?.fullName || "Khách du lịch"}
                  </p>
                  <p className="text-xs text-gray-500">Khách du lịch</p>
                </div>
              </div>

              <button
                onClick={handleLogout}
                className="flex items-center gap-2 px-4 py-2 rounded-lg border border-gray-200 text-sm font-medium text-gray-600 hover:bg-red-50 hover:text-red-600 hover:border-red-200 transition"
              >
                <LogOut size={17} />
                Đăng xuất
              </button>
            </div>

            {/* Mobile menu button */}
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="lg:hidden p-2 rounded-lg text-gray-700 hover:bg-gray-100"
              aria-label="Mở menu"
            >
              {isMenuOpen ? <X size={25} /> : <Menu size={25} />}
            </button>
          </div>
        </div>

        {/* Mobile navigation */}
        {isMenuOpen && (
          <div className="lg:hidden border-t border-gray-100 bg-white px-4 py-4 space-y-3">
            {navItems.map((item) => (
              <Link
                key={item.name}
                to={item.path}
                onClick={() => setIsMenuOpen(false)}
                className="block py-2 text-sm font-medium text-gray-700 hover:text-emerald-600"
              >
                {item.name}
              </Link>
            ))}

            <div className="border-t border-gray-100 pt-4">
              <p className="text-sm font-semibold text-gray-800 mb-3">
                {user?.fullName || "Khách du lịch"}
              </p>

              <button
                onClick={handleLogout}
                className="flex items-center gap-2 text-sm text-red-600 font-medium"
              >
                <LogOut size={17} />
                Đăng xuất
              </button>
            </div>
          </div>
        )}
      </header>

      {/* ================= MAIN CONTENT ================= */}
      <main className="flex-1">
        <Outlet />
      </main>

      {/* ================= FOOTER ================= */}
      <footer className="bg-gray-900 text-gray-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
            {/* About */}
            <div>
              <div className="flex items-center gap-3 mb-5">
                <div className="w-10 h-10 rounded-xl bg-emerald-600 flex items-center justify-center">
                  <Compass className="w-6 h-6 text-white" />
                </div>

                <h2 className="text-lg font-bold text-white">
                  Con Chim Tourism
                </h2>
              </div>

              <p className="text-sm leading-7 text-gray-400">
                Nền tảng kết nối thanh niên địa phương với du khách, cùng quảng
                bá cảnh quan, văn hóa và những giá trị đặc trưng của du lịch
                cộng đồng.
              </p>
            </div>

            {/* Quick links */}
            <div>
              <h3 className="text-base font-semibold text-white mb-5">
                Khám phá
              </h3>

              <ul className="space-y-3 text-sm">
                <li>
                  <Link to="/" className="hover:text-emerald-400">
                    Trang chủ
                  </Link>
                </li>
                <li>
                  <Link to="/#destinations" className="hover:text-emerald-400">
                    Điểm đến du lịch
                  </Link>
                </li>
                <li>
                  <Link to="/#activities" className="hover:text-emerald-400">
                    Hoạt động trải nghiệm
                  </Link>
                </li>
                <li>
                  <Link to="/#products" className="hover:text-emerald-400">
                    Sản phẩm địa phương
                  </Link>
                </li>
              </ul>
            </div>

            {/* Support */}
            <div>
              <h3 className="text-base font-semibold text-white mb-5">
                Hỗ trợ
              </h3>

              <ul className="space-y-3 text-sm">
                <li>
                  <a href="#about" className="hover:text-emerald-400">
                    Giới thiệu
                  </a>
                </li>
                <li>
                  <a href="#contact" className="hover:text-emerald-400">
                    Liên hệ
                  </a>
                </li>
                <li>
                  <a href="#policy" className="hover:text-emerald-400">
                    Chính sách
                  </a>
                </li>
              </ul>
            </div>

            {/* Contact */}
            <div>
              <h3 className="text-base font-semibold text-white mb-5">
                Thông tin liên hệ
              </h3>

              <ul className="space-y-4 text-sm">
                <li className="flex items-start gap-3">
                  <MapPin size={18} className="text-emerald-400 shrink-0" />
                  <span>Trà Vinh, Việt Nam</span>
                </li>

                <li className="flex items-center gap-3">
                  <Phone size={18} className="text-emerald-400 shrink-0" />
                  <span>Thông tin điện thoại</span>
                </li>

                <li className="flex items-center gap-3">
                  <Mail size={18} className="text-emerald-400 shrink-0" />
                  <span>Thông tin email</span>
                </li>
              </ul>

              <div className="flex items-center gap-4 mt-5">
                <a
                  href="#facebook"
                  aria-label="Facebook"
                  className="w-9 h-9 flex items-center justify-center rounded-full bg-gray-800 hover:bg-emerald-600 transition"
                >
                  F
                </a>

                <a
                  href="#instagram"
                  aria-label="Instagram"
                  className="w-9 h-9 flex items-center justify-center rounded-full bg-gray-800 hover:bg-emerald-600 transition"
                >
                  I
                </a>
              </div>
            </div>
          </div>

          <div className="border-t border-gray-700 mt-10 pt-6 text-center">
            <p className="text-sm text-gray-400">
              © {new Date().getFullYear()} Con Chim Tourism. All rights
              reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

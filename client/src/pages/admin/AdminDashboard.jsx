import { Users, MapPin, CalendarDays, MessageSquare } from "lucide-react";

const statistics = [
  {
    title: "Tài khoản",
    value: "120",
    icon: Users,
    color: "bg-blue-100 text-blue-600",
  },
  {
    title: "Địa điểm du lịch",
    value: "35",
    icon: MapPin,
    color: "bg-emerald-100 text-emerald-600",
  },
  {
    title: "Hoạt động",
    value: "24",
    icon: CalendarDays,
    color: "bg-orange-100 text-orange-600",
  },
  {
    title: "Đánh giá",
    value: "86",
    icon: MessageSquare,
    color: "bg-purple-100 text-purple-600",
  },
];

export default function AdminDashboard() {
  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Tổng quan hệ thống</h1>
        <p className="mt-1 text-sm text-gray-500">
          Theo dõi tình hình hoạt động của hệ thống du lịch cộng đồng.
        </p>
      </div>

      {/* Thống kê */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {statistics.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.title}
              className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">{item.title}</p>
                  <h2 className="mt-2 text-3xl font-bold text-gray-800">
                    {item.value}
                  </h2>
                </div>

                <div className={`rounded-xl p-3 ${item.color}`}>
                  <Icon size={25} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Khu vực giới thiệu */}
      <div className="mt-6 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-gray-800">
          Chào mừng đến với trang quản trị
        </h2>

        <p className="mt-2 text-sm leading-6 text-gray-600">
          Tại đây, quản trị viên có thể quản lý tài khoản, danh mục, địa điểm du
          lịch, hoạt động cộng đồng, nội dung văn hóa, sản phẩm, dịch vụ và đánh
          giá của người dùng.
        </p>
      </div>
    </div>
  );
}

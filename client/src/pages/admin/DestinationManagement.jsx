import { useEffect, useState } from "react";
import {
  getAdminDestinationsAPI,
  approveDestinationAPI,
  rejectDestinationAPI,
} from "../../services/destinationService";

export default function DestinationManagement() {
  const [destinations, setDestinations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [processingId, setProcessingId] = useState(null);

  // Tải danh sách địa điểm
  const fetchDestinations = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getAdminDestinationsAPI();

      // Hỗ trợ các dạng dữ liệu API thường trả về
      const data = response.destinations || response.data || [];

      setDestinations(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Lỗi lấy danh sách địa điểm:", err);

      setError(
        err.response?.data?.message ||
          "Không thể tải danh sách địa điểm. Vui lòng kiểm tra Backend và quyền ADMIN.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDestinations();
  }, []);

  // Tìm kiếm địa điểm
  const filteredDestinations = destinations.filter((item) => {
    const keyword = search.toLowerCase();

    return (
      item.name?.toLowerCase().includes(keyword) ||
      item.address?.toLowerCase().includes(keyword) ||
      item.category?.name?.toLowerCase().includes(keyword)
    );
  });

  // Duyệt địa điểm
  const handleApprove = async (id) => {
    if (!window.confirm("Bạn có chắc chắn muốn duyệt địa điểm này?")) {
      return;
    }

    try {
      setProcessingId(id);
      await approveDestinationAPI(id);
      alert("Duyệt địa điểm thành công!");
      await fetchDestinations();
    } catch (err) {
      alert(err.response?.data?.message || "Không thể duyệt địa điểm.");
    } finally {
      setProcessingId(null);
    }
  };

  // Từ chối địa điểm
  const handleReject = async (id) => {
    if (!window.confirm("Bạn có chắc chắn muốn từ chối địa điểm này?")) {
      return;
    }

    try {
      setProcessingId(id);
      await rejectDestinationAPI(id);
      alert("Đã từ chối địa điểm!");
      await fetchDestinations();
    } catch (err) {
      alert(err.response?.data?.message || "Không thể từ chối địa điểm.");
    } finally {
      setProcessingId(null);
    }
  };

  const getStatusLabel = (status) => {
    switch (status) {
      case "APPROVED":
        return "Đã duyệt";
      case "REJECTED":
        return "Đã từ chối";
      case "PENDING":
        return "Chờ duyệt";
      default:
        return status || "Chưa xác định";
    }
  };

  return (
    <div className="p-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            Quản lý địa điểm du lịch
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Theo dõi, kiểm duyệt các địa điểm do thanh niên đăng tải.
          </p>
        </div>

        <button
          onClick={fetchDestinations}
          className="rounded-lg border border-gray-300 px-4 py-2 text-sm hover:bg-gray-100"
        >
          Làm mới danh sách
        </button>
      </div>

      <div className="mb-5 rounded-lg bg-white p-4 shadow-sm">
        <label className="mb-2 block text-sm font-medium text-gray-700">
          Tìm kiếm địa điểm
        </label>

        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Nhập tên địa điểm, địa chỉ hoặc danh mục..."
          className="w-full rounded-lg border border-gray-300 px-4 py-2 outline-none focus:border-blue-500"
        />
      </div>

      <div className="overflow-hidden rounded-lg bg-white shadow-sm">
        {loading ? (
          <div className="p-10 text-center text-gray-500">
            Đang tải danh sách địa điểm...
          </div>
        ) : error ? (
          <div className="p-6 text-center">
            <p className="mb-4 text-red-600">{error}</p>
            <button
              onClick={fetchDestinations}
              className="rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
            >
              Thử tải lại
            </button>
          </div>
        ) : filteredDestinations.length === 0 ? (
          <div className="p-10 text-center text-gray-500">
            Không tìm thấy địa điểm nào.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 text-gray-600">
                <tr>
                  <th className="px-5 py-4">STT</th>
                  <th className="px-5 py-4">Tên địa điểm</th>
                  <th className="px-5 py-4">Danh mục</th>
                  <th className="px-5 py-4">Địa chỉ</th>
                  <th className="px-5 py-4">Người đăng</th>
                  <th className="px-5 py-4">Trạng thái</th>
                  <th className="px-5 py-4">Thao tác</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {filteredDestinations.map((item, index) => (
                  <tr key={item.id} className="hover:bg-gray-50">
                    <td className="px-5 py-4">{index + 1}</td>

                    <td className="px-5 py-4 font-medium text-gray-800">
                      {item.name || "Chưa có tên"}
                    </td>

                    <td className="px-5 py-4">
                      {item.category?.name || "Chưa phân loại"}
                    </td>

                    <td className="px-5 py-4">
                      {item.address || "Chưa có địa chỉ"}
                    </td>

                    <td className="px-5 py-4">
                      {item.creator?.fullName ||
                        item.creator?.name ||
                        "Chưa xác định"}
                    </td>

                    <td className="px-5 py-4">
                      <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-700">
                        {getStatusLabel(item.status)}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      {item.status === "PENDING" ? (
                        <div className="flex gap-2">
                          <button
                            disabled={processingId === item.id}
                            onClick={() => handleApprove(item.id)}
                            className="rounded-md bg-green-600 px-3 py-1.5 text-white hover:bg-green-700 disabled:opacity-50"
                          >
                            Duyệt
                          </button>

                          <button
                            disabled={processingId === item.id}
                            onClick={() => handleReject(item.id)}
                            className="rounded-md bg-red-600 px-3 py-1.5 text-white hover:bg-red-700 disabled:opacity-50"
                          >
                            Từ chối
                          </button>
                        </div>
                      ) : (
                        <span className="text-gray-400">Không có thao tác</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <p className="mt-4 text-sm text-gray-500">
        Tổng số địa điểm: {filteredDestinations.length}
      </p>
    </div>
  );
}

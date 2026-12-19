import { useEffect, useState } from "react";
import {
  Search,
  Plus,
  Pencil,
  Trash2,
  RefreshCw,
  X,
  Users,
} from "lucide-react";

import useAuthStore from "../../stores/authStore";
import useUserStore from "../../stores/userStore";

import { getRolesAPI } from "../../services/userService";

export default function UserManagement() {
  // Lấy token từ authStore
  const token = useAuthStore((state) => state.token);

  // Lấy state và actions từ userStore
  const users = useUserStore((state) => state.users);
  const loading = useUserStore((state) => state.loading);
  const error = useUserStore((state) => state.error);

  const fetchUsers = useUserStore((state) => state.fetchUsers);
  const createUser = useUserStore((state) => state.createUser);
  const updateUser = useUserStore((state) => state.updateUser);
  const deleteUser = useUserStore((state) => state.deleteUser);
  const clearError = useUserStore((state) => state.clearError);

  // State giao diện
  const [roles, setRoles] = useState([]);
  const [saving, setSaving] = useState(false);

  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const [showModal, setShowModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);

  const [message, setMessage] = useState("");

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: "",
    phone: "",
    address: "",
    roleId: "",
    status: "ACTIVE",
  });

  // Tham số tìm kiếm
  const filterParams = {
    search,
    roleId: roleFilter,
    status: statusFilter,
  };

  // Lấy danh sách người dùng từ userStore
  useEffect(() => {
    if (token) {
      fetchUsers(filterParams);
    }
  }, [token, search, roleFilter, statusFilter, fetchUsers]);

  // Lấy danh sách vai trò
  useEffect(() => {
    const fetchRoles = async () => {
      try {
        const response = await getRolesAPI();
        setRoles(response.data || []);
      } catch (err) {
        console.error(
          err.response?.data?.message || "Không thể tải danh sách vai trò.",
        );
      }
    };

    if (token) {
      fetchRoles();
    }
  }, [token]);

  // Thay đổi dữ liệu form
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Mở form thêm mới
  const handleAdd = () => {
    setEditingUser(null);

    setFormData({
      fullName: "",
      email: "",
      password: "",
      phone: "",
      address: "",
      roleId: "",
      status: "ACTIVE",
    });

    setMessage("");
    clearError();
    setShowModal(true);
  };

  // Mở form chỉnh sửa
  const handleEdit = (user) => {
    setEditingUser(user);

    setFormData({
      fullName: user.fullName || "",
      email: user.email || "",
      password: "",
      phone: user.phone || "",
      address: user.address || "",
      roleId: String(user.roleId || user.role?.id || ""),
      status: user.status || "ACTIVE",
    });

    setMessage("");
    clearError();
    setShowModal(true);
  };

  // Thêm hoặc cập nhật người dùng
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setMessage("");
      clearError();

      const payload = {
        fullName: formData.fullName.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        address: formData.address.trim(),
        roleId: Number(formData.roleId),
        status: formData.status,
      };

      if (!editingUser) {
        payload.password = formData.password;

        await createUser(payload);

        setMessage("Thêm người dùng thành công.");
      } else {
        if (formData.password.trim()) {
          payload.password = formData.password;
        }

        await updateUser(editingUser.id, payload);

        setMessage("Cập nhật người dùng thành công.");
      }

      setShowModal(false);

      // Cập nhật lại danh sách theo bộ lọc hiện tại
      await fetchUsers(filterParams);
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  // Xóa người dùng
  const handleDelete = async (user) => {
    const confirmed = window.confirm(
      `Bạn có chắc chắn muốn xóa tài khoản "${user.fullName}" không?`,
    );

    if (!confirmed) return;

    try {
      setMessage("");
      clearError();

      await deleteUser(user.id);

      setMessage("Xóa người dùng thành công.");

      // Tải lại danh sách
      await fetchUsers(filterParams);
    } catch (err) {
      console.error(err);
    }
  };

  // Làm mới danh sách
  const handleRefresh = () => {
    clearError();
    fetchUsers(filterParams);
  };

  // Hiển thị tên vai trò
  const getRoleName = (user) => {
    return user.role?.name || user.role?.code || "Chưa xác định";
  };

  return (
    <div className="space-y-6">
      {/* Tiêu đề */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            Quản lý người dùng
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Quản lý tài khoản quản trị viên, thanh niên và khách du lịch.
          </p>
        </div>

        <button
          onClick={handleAdd}
          className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-white hover:bg-blue-700"
        >
          <Plus size={18} />
          Thêm người dùng
        </button>
      </div>

      {/* Thông báo */}
      {message && (
        <div className="rounded-lg bg-green-50 px-4 py-3 text-sm text-green-700">
          {message}
        </div>
      )}

      {error && (
        <div className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Bộ lọc */}
      <div className="rounded-xl border border-gray-200 bg-white p-4">
        <div className="grid gap-3 md:grid-cols-3">
          <div className="relative">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type="text"
              placeholder="Tìm theo tên hoặc email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-lg border border-gray-300 py-2.5 pl-10 pr-3 outline-none focus:border-blue-500"
            />
          </div>

          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="rounded-lg border border-gray-300 px-3 py-2.5 outline-none focus:border-blue-500"
          >
            <option value="">Tất cả vai trò</option>

            {roles.map((role) => (
              <option key={role.id} value={role.id}>
                {role.name || role.code}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg border border-gray-300 px-3 py-2.5 outline-none focus:border-blue-500"
          >
            <option value="">Tất cả trạng thái</option>
            <option value="ACTIVE">Đang hoạt động</option>
            <option value="INACTIVE">Ngừng hoạt động</option>
            <option value="LOCKED">Đã khóa</option>
          </select>
        </div>
      </div>

      {/* Bảng người dùng */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
        <div className="flex items-center justify-between border-b border-gray-200 px-5 py-4">
          <div className="flex items-center gap-2">
            <Users size={20} className="text-blue-600" />

            <h2 className="font-semibold text-gray-800">
              Danh sách người dùng
            </h2>

            <span className="rounded-full bg-gray-100 px-2 py-1 text-xs text-gray-600">
              {users.length}
            </span>
          </div>

          <button
            onClick={handleRefresh}
            disabled={loading}
            className="flex items-center gap-2 text-sm text-gray-600 hover:text-blue-600 disabled:opacity-50"
          >
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
            Làm mới
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left text-sm">
            <thead className="bg-gray-50 text-gray-600">
              <tr>
                <th className="px-5 py-3">STT</th>
                <th className="px-5 py-3">Người dùng</th>
                <th className="px-5 py-3">Số điện thoại</th>
                <th className="px-5 py-3">Vai trò</th>
                <th className="px-5 py-3">Trạng thái</th>
                <th className="px-5 py-3 text-center">Thao tác</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan="6" className="py-10 text-center text-gray-500">
                    Đang tải dữ liệu...
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan="6" className="py-10 text-center text-gray-500">
                    Không tìm thấy người dùng.
                  </td>
                </tr>
              ) : (
                users.map((user, index) => (
                  <tr key={user.id} className="hover:bg-gray-50">
                    <td className="px-5 py-4">{index + 1}</td>

                    <td className="px-5 py-4">
                      <p className="font-medium text-gray-800">
                        {user.fullName}
                      </p>

                      <p className="mt-1 text-xs text-gray-500">{user.email}</p>
                    </td>

                    <td className="px-5 py-4">
                      {user.phone || "Chưa cập nhật"}
                    </td>

                    <td className="px-5 py-4">{getRoleName(user)}</td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                          user.status === "ACTIVE"
                            ? "bg-green-100 text-green-700"
                            : user.status === "LOCKED"
                              ? "bg-red-100 text-red-700"
                              : "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {user.status === "ACTIVE"
                          ? "Đang hoạt động"
                          : user.status === "LOCKED"
                            ? "Đã khóa"
                            : "Ngừng hoạt động"}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex justify-center gap-2">
                        <button
                          onClick={() => handleEdit(user)}
                          title="Chỉnh sửa"
                          className="rounded-lg p-2 text-blue-600 hover:bg-blue-50"
                        >
                          <Pencil size={17} />
                        </button>

                        <button
                          onClick={() => handleDelete(user)}
                          title="Xóa"
                          className="rounded-lg p-2 text-red-600 hover:bg-red-50"
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal thêm / sửa */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b px-6 py-4">
              <h2 className="text-lg font-bold text-gray-800">
                {editingUser ? "Cập nhật người dùng" : "Thêm người dùng"}
              </h2>

              <button
                onClick={() => setShowModal(false)}
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 p-6">
              <div>
                <label className="mb-1 block text-sm font-medium">
                  Họ và tên
                </label>

                <input
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleChange}
                  required
                  className="w-full rounded-lg border px-3 py-2.5 outline-none focus:border-blue-500"
                  placeholder="Nhập họ và tên"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium">Email</label>

                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  className="w-full rounded-lg border px-3 py-2.5 outline-none focus:border-blue-500"
                  placeholder="Nhập email"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium">
                  {editingUser ? "Mật khẩu mới (không bắt buộc)" : "Mật khẩu"}
                </label>

                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  required={!editingUser}
                  minLength={8}
                  className="w-full rounded-lg border px-3 py-2.5 outline-none focus:border-blue-500"
                  placeholder="Nhập mật khẩu"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium">
                  Số điện thoại
                </label>

                <input
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  className="w-full rounded-lg border px-3 py-2.5 outline-none focus:border-blue-500"
                  placeholder="Nhập số điện thoại"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium">
                  Địa chỉ
                </label>

                <input
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  className="w-full rounded-lg border px-3 py-2.5 outline-none focus:border-blue-500"
                  placeholder="Nhập địa chỉ"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium">
                  Vai trò
                </label>

                <select
                  name="roleId"
                  value={formData.roleId}
                  onChange={handleChange}
                  required
                  className="w-full rounded-lg border px-3 py-2.5 outline-none focus:border-blue-500"
                >
                  <option value="">-- Chọn vai trò --</option>

                  {roles.map((role) => (
                    <option key={role.id} value={role.id}>
                      {role.name || role.code}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium">
                  Trạng thái
                </label>

                <select
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  className="w-full rounded-lg border px-3 py-2.5 outline-none focus:border-blue-500"
                >
                  <option value="ACTIVE">Đang hoạt động</option>
                  <option value="INACTIVE">Ngừng hoạt động</option>
                  <option value="LOCKED">Đã khóa</option>
                </select>
              </div>

              <div className="flex justify-end gap-3 border-t pt-4">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="rounded-lg border px-4 py-2 text-gray-600 hover:bg-gray-50"
                >
                  Hủy
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-blue-600 px-5 py-2 text-white hover:bg-blue-700 disabled:opacity-50"
                >
                  {saving
                    ? "Đang xử lý..."
                    : editingUser
                      ? "Lưu thay đổi"
                      : "Thêm người dùng"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

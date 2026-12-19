import api from "../lib/axios";

// Lấy danh sách người dùng
export const getUsersAPI = async (params = {}) => {
  const response = await api.get("/admin/users", { params });
  return response.data;
};

// Thêm người dùng
export const createUserAPI = async (data) => {
  const response = await api.post("/admin/users", data);
  return response.data;
};

// Cập nhật người dùng
export const updateUserAPI = async (id, data) => {
  const response = await api.put(`/admin/users/${id}/user`, data);
  return response.data;
};

// Xóa người dùng
export const deleteUserAPI = async (id) => {
  const response = await api.delete(`/admin/users/${id}`);
  return response.data;
};

// Lấy danh sách vai trò
export const getRolesAPI = async () => {
  const response = await api.get("/admin/users/roles");
  return response.data;
};

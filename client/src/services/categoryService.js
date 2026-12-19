import api from "../lib/axios";

// Lấy danh sách danh mục
export const getCategoriesAPI = async (params = {}) => {
  const response = await api.get("/categories", { params });
  return response.data;
};

// Thêm danh mục
export const createCategoryAPI = async (data) => {
  const response = await api.post("/categories", data);
  return response.data;
};

// Cập nhật danh mục
export const updateCategoryAPI = async (id, data) => {
  const response = await api.put(`/categories/${id}`, data);
  return response.data;
};

// Xóa danh mục
export const deleteCategoryAPI = async (id) => {
  const response = await api.delete(`/categories/${id}`);
  return response.data;
};

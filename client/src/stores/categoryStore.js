import { create } from "zustand";

import {
  getCategoriesAPI,
  createCategoryAPI,
  updateCategoryAPI,
  deleteCategoryAPI,
} from "../services/categoryService";

const useCategoryStore = create((set) => ({
  categories: [],
  loading: false,
  error: null,

  // Lấy danh sách danh mục
  fetchCategories: async (params = {}) => {
    try {
      set({ loading: true, error: null });

      const response = await getCategoriesAPI(params);

      set({
        categories: response.categories || [],
        loading: false,
      });

      return response;
    } catch (error) {
      const message =
        error.response?.data?.message || "Không thể tải danh sách danh mục.";

      set({
        error: message,
        loading: false,
      });

      throw error;
    }
  },

  // Thêm danh mục
  createCategory: async (data) => {
    try {
      set({ loading: true, error: null });

      const response = await createCategoryAPI(data);

      set({ loading: false });

      return response;
    } catch (error) {
      const message =
        error.response?.data?.message || "Không thể thêm danh mục.";

      set({ error: message, loading: false });

      throw error;
    }
  },

  // Cập nhật danh mục
  updateCategory: async (id, data) => {
    try {
      set({ loading: true, error: null });

      const response = await updateCategoryAPI(id, data);

      set({ loading: false });

      return response;
    } catch (error) {
      const message =
        error.response?.data?.message || "Không thể cập nhật danh mục.";

      set({ error: message, loading: false });

      throw error;
    }
  },

  // Xóa danh mục
  deleteCategory: async (id) => {
    try {
      set({ loading: true, error: null });

      const response = await deleteCategoryAPI(id);

      set({ loading: false });

      return response;
    } catch (error) {
      const message =
        error.response?.data?.message || "Không thể xóa danh mục.";

      set({ error: message, loading: false });

      throw error;
    }
  },

  clearError: () => set({ error: null }),
}));

export default useCategoryStore;

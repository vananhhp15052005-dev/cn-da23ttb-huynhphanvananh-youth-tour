import { create } from "zustand";

import {
  getUsersAPI,
  createUserAPI,
  updateUserAPI,
  deleteUserAPI,
} from "../services/userService";

const useUserStore = create((set) => ({
  // State
  users: [],
  loading: false,
  error: null,

  // Lấy danh sách người dùng
  fetchUsers: async (params = {}) => {
    try {
      set({ loading: true, error: null });

      const response = await getUsersAPI(params);

      set({
        users: response.data || [],
        loading: false,
      });

      return response;
    } catch (error) {
      const message =
        error.response?.data?.message || "Không thể tải danh sách người dùng.";

      set({
        error: message,
        loading: false,
      });

      throw error;
    }
  },

  // Thêm người dùng
  createUser: async (data) => {
    try {
      set({ loading: true, error: null });

      const response = await createUserAPI(data);

      set({ loading: false });

      return response;
    } catch (error) {
      const message =
        error.response?.data?.message || "Không thể thêm người dùng.";

      set({ error: message, loading: false });

      throw error;
    }
  },

  // Cập nhật người dùng
  updateUser: async (id, data) => {
    try {
      set({ loading: true, error: null });

      const response = await updateUserAPI(id, data);

      set({ loading: false });

      return response;
    } catch (error) {
      const message =
        error.response?.data?.message || "Không thể cập nhật người dùng.";

      set({ error: message, loading: false });

      throw error;
    }
  },

  // Xóa người dùng
  deleteUser: async (id) => {
    try {
      set({ loading: true, error: null });

      const response = await deleteUserAPI(id);

      set({ loading: false });

      return response;
    } catch (error) {
      const message =
        error.response?.data?.message || "Không thể xóa người dùng.";

      set({ error: message, loading: false });

      throw error;
    }
  },

  // Xóa thông báo lỗi
  clearError: () => set({ error: null }),

  // Xóa danh sách người dùng
  clearUsers: () =>
    set({
      users: [],
      error: null,
    }),
}));

export default useUserStore;

import api from "../lib/axios";

// Đăng nhập
export const loginAPI = async (data) => {
  const response = await api.post("/auth/login", data);
  return response.data;
};

// Đăng ký
export const registerAPI = async (data) => {
  const response = await api.post("/auth/register", data);
  return response.data;
};

import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

// Lấy token đã lưu trong Zustand persist
const getToken = () => {
  try {
    const authData = JSON.parse(localStorage.getItem("conchim-auth"));
    return authData?.state?.token || localStorage.getItem("conchim_token");
  } catch {
    return localStorage.getItem("conchim_token");
  }
};

// Lấy danh sách địa điểm dành cho ADMIN
export const getAdminDestinationsAPI = async () => {
  const token = getToken();

  const response = await axios.get(`${API_URL}/destinations/admin`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
};

// Duyệt địa điểm
export const approveDestinationAPI = async (id) => {
  const token = getToken();

  const response = await axios.patch(
    `${API_URL}/destinations/admin/${id}/approve`,
    {},
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
  );

  return response.data;
};

// Từ chối địa điểm
export const rejectDestinationAPI = async (id) => {
  const token = getToken();

  const response = await axios.patch(
    `${API_URL}/destinations/admin/${id}/reject`,
    {},
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
  );

  return response.data;
};

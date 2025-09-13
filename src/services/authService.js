import axiosInstance from "./axiosInstance"; // import your instance

const API_URL = "/auth"; // base path for auth routes

const register = async (data) => {
  return await axiosInstance.post(`${API_URL}/register`, data);
};

const login = async (data) => {
  return await axiosInstance.post(`${API_URL}/login`, data);
};

const updateAccountPassword = async (data) => {
  return await axiosInstance.put(`${API_URL}/update`, data);
};

const updateEmailPassword = async (data) => {
  return await axiosInstance.put(`${API_URL}/update-email-password`, data);
};

const getUser = async () => {
  return await axiosInstance.get(`${API_URL}/me`);
};

const logout = () => {
  localStorage.removeItem("token"); // clear token cookie
};

export default {
  register,
  login,
  updateAccountPassword,
  updateEmailPassword,
  getUser,
  logout,
};

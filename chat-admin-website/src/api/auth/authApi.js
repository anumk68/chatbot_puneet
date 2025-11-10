import axios from "axios";

const API_URL = "http://localhost:6001/api/auth";
const API_BASE = "http://localhost:6001/api/auth";

// ---------------- SIGNUP ----------------
export const signup = async (data) => {
  const res = await axios.post(`${API_URL}/signup`, data);
  return res.data;
};

// ---------------- LOGIN ----------------
export const login = async (data) => {
  const res = await axios.post(`${API_URL}/login`, data);
  return res.data;
};

// ---------------- LOGOUT ----------------
export const logoutUserAPI = async (token) => {
  const res = await axios.post(
    `${API_URL}/logout`,
    {},
    { headers: { Authorization: `Bearer ${token}` } }
  );
  return res.data;
};

// ---------------- FORGOT PASSWORD ----------------
export const forgotPasswordAPI = async (email) => {
  const res = await axios.post(`${API_BASE}/forgot-password`, { email });
  return res.data;
};

// ---------------- RESET PASSWORD ----------------
export const resetPasswordAPI = async (token, new_password) => {
  const res = await axios.post(`${API_BASE}/reset-password`, {
    token,
    new_password,
  });
  return res.data;
};

// ---------------- EXPORT ALL ----------------
export default {
  signup,
  login,
  logoutUserAPI,
  forgotPasswordAPI,
  resetPasswordAPI,
};

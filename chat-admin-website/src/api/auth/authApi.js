import axios from "axios";

const API_URL = "http://localhost:6001/api/auth";
<<<<<<< HEAD
const API_BASE = "http://localhost:6001/api/auth";

// ---------------- SIGNUP ----------------
=======

// ✅ SIGNUP
>>>>>>> 329ce0e6b3e75704cf34199b59365749b974fc93
export const signup = async (data) => {
  const res = await axios.post(`${API_URL}/signup`, data);
  return res.data;
};

<<<<<<< HEAD
// ---------------- LOGIN ----------------
=======
// ✅ LOGIN
>>>>>>> 329ce0e6b3e75704cf34199b59365749b974fc93
export const login = async (data) => {
  const res = await axios.post(`${API_URL}/login`, data);
  return res.data;
};

<<<<<<< HEAD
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
=======
export default {
  signup,
  login,
>>>>>>> 329ce0e6b3e75704cf34199b59365749b974fc93
};

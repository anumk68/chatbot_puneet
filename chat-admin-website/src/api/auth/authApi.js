import axios from "axios";

const API_URL = "http://localhost:6001/api/auth";

// ✅ SIGNUP
export const signup = async (data) => {
  const res = await axios.post(`${API_URL}/signup`, data);
  return res.data;
};

// ✅ LOGIN
export const login = async (data) => {
  const res = await axios.post(`${API_URL}/login`, data);
  return res.data;
};

export default {
  signup,
  login,
};

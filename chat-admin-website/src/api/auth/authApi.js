import axios from "axios";

const API_URL = "http://localhost:6001/api/auth";

// ✅ LOGIN
const login = async ({ email, password }) => {
  const response = await axios.post(`${API_URL}/login`, {
    email,
    password,
  });

  return response.data; // { success, token, user }
};

// ✅ REGISTER
const register = async (userData) => {
  const response = await axios.post(`${API_URL}/register`, userData);
  return response.data; // { success, message }
};

export default {
  login,
  register,
};

import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import authApi from "../../api/auth/authApi";
import axios from "axios";

const API_BASE_URL = "https://digirush.chat/api";

// LOGIN
export const loginUser = createAsyncThunk(
  "auth/loginUser",
  async ({ email, password, expectedRole }, { rejectWithValue }) => {
    try {
      const response = await authApi.login({ email, password });
      const token = response.access_token || response.token || null;
      const role = response.role || response.user?.role || "user";

      if (
        expectedRole &&
        response.role &&
        response.role !== expectedRole &&
        !(expectedRole === "user" && response.role === "agent")
      ) {
        return rejectWithValue(`Please login as ${expectedRole}`);
      }

      const userData = {
        token,
        role,
        id: response.user?.id || response.user?._id || null,
        name: response.user?.name || "",
        email: response.user?.email || email,
        status: "active",
      };

      //  Auto-set active status for agents
      if (role === "agent" && token && userData.id) {
        await axios.post(
          `${API_BASE_URL}/user/status`,
          { user_id: userData.id, status: "active" },
          { headers: { Authorization: `Bearer ${token}` } }
        );
        console.log(" Agent activated on login");
      }

      localStorage.setItem("user", JSON.stringify(userData));
      return userData;
    } catch (error) {
      console.error("Login error:", error);
      return rejectWithValue(
        error.response?.data?.message ||
          error.message ||
          "Login failed, please try again."
      );
    }
  }
);

// REGISTER
export const registerUser = createAsyncThunk(
  "auth/registerUser",
  async (userData, { rejectWithValue }) => {
    try {
      const payload = { ...userData, status: userData.status || "active" };
      const response = await authApi.register(payload);
      return response;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Registration failed."
      );
    }
  }
);

const storedUser = localStorage.getItem("user");
const initialState = {
  user: storedUser ? JSON.parse(storedUser) : null,
  status: "idle",
  error: null,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    logout: (state) => {
      if (state.user?.role === "agent" && state.user?.id && state.user?.token) {
        axios
          .post(
            `${API_BASE_URL}/user/status`,
            { user_id: state.user.id, status: "inactive" },
            { headers: { Authorization: `Bearer ${state.user.token}` } }
          )
          .then(() => console.log(" Agent set inactive on logout"))
          .catch((err) => console.error(" Failed to deactivate agent:", err));
      }

      localStorage.removeItem("user");
      state.user = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginUser.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.user = action.payload;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      })
      .addCase(registerUser.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(registerUser.fulfilled, (state) => {
        state.status = "succeeded";
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      });
  },
});

export const { logout } = authSlice.actions;
export default authSlice.reducer;

import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { signup, login } from "../../api/auth/authApi";

// ✅ LOGIN
export const loginUser = createAsyncThunk(
  "auth/loginUser",
  async ({ email, password }, { rejectWithValue }) => {
    try {
      const response = await login({ email, password });

      if (!response.token) {
        return rejectWithValue("Invalid login response: token missing");
      }

      const userData = {
        token: response.token,
        email: response.email,
        name: response.name,
        role: response.role,
        chatbot_id: response.chatbot_id,
      };

      localStorage.setItem("user", JSON.stringify(userData));

      return userData;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Login failed. Try again."
      );
    }
  }
);

// ✅ SIGNUP
export const registerUser = createAsyncThunk(
  "auth/registerUser",
  async ({ name, email, password }, { rejectWithValue }) => {
    try {
      const response = await signup({
        name,
        email,
        password,
        role: "admin",       // ✅ backend required
        status: "inactive",  // ✅ backend required
      });

      return response; // message + chatbot_id
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Signup failed."
      );
    }
  }
);

const storedUser = localStorage.getItem("user");

const authSlice = createSlice({
  name: "auth",
  initialState: {
    user: storedUser ? JSON.parse(storedUser) : null,
    status: "idle",
    error: null,
  },

  reducers: {
    logout: (state) => {
      localStorage.removeItem("user");
      state.user = null;
    },
  },

  extraReducers: (builder) => {
    builder
      // ✅ LOGIN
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

      // ✅ REGISTER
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

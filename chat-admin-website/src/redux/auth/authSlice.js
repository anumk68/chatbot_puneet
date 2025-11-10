import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
<<<<<<< HEAD
import { signup, login, logoutUserAPI } from "../../api/auth/authApi";

// --------------- LOGIN ----------------
=======
import { signup, login } from "../../api/auth/authApi";

// ✅ LOGIN
>>>>>>> 329ce0e6b3e75704cf34199b59365749b974fc93
export const loginUser = createAsyncThunk(
  "auth/loginUser",
  async ({ email, password }, { rejectWithValue }) => {
    try {
<<<<<<< HEAD
      const data = await login({ email, password }); // res.data from backend

      if (!data.token) {
=======
      const response = await login({ email, password });

      if (!response.token) {
>>>>>>> 329ce0e6b3e75704cf34199b59365749b974fc93
        return rejectWithValue("Invalid login response: token missing");
      }

      const userData = {
<<<<<<< HEAD
        token: data.token,
        email: data.email,
        name: data.name,
        role: data.role,
        chatbot_id: data.chatbot_id,
      };

      localStorage.setItem("user", JSON.stringify(userData));
=======
        token: response.token,
        email: response.email,
        name: response.name,
        role: response.role,
        chatbot_id: response.chatbot_id,
      };

      localStorage.setItem("user", JSON.stringify(userData));

>>>>>>> 329ce0e6b3e75704cf34199b59365749b974fc93
      return userData;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Login failed. Try again."
      );
    }
  }
);

<<<<<<< HEAD
// --------------- SIGNUP ----------------
=======
// ✅ SIGNUP
>>>>>>> 329ce0e6b3e75704cf34199b59365749b974fc93
export const registerUser = createAsyncThunk(
  "auth/registerUser",
  async ({ name, email, password }, { rejectWithValue }) => {
    try {
      const response = await signup({
        name,
        email,
        password,
<<<<<<< HEAD
        role: "admin",
        status: "inactive",
      });
      return response; // { message, chatbot_id }
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Signup failed.");
=======
        role: "admin",       // ✅ backend required
        status: "inactive",  // ✅ backend required
      });

      return response; // message + chatbot_id
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Signup failed."
      );
>>>>>>> 329ce0e6b3e75704cf34199b59365749b974fc93
    }
  }
);

<<<<<<< HEAD
// --------------- LOGOUT ----------------
export const logoutUser = createAsyncThunk(
  "auth/logoutUser",
  async (_, { dispatch, rejectWithValue }) => {
    try {
      const token = JSON.parse(localStorage.getItem("user"))?.token;
      if (!token) throw new Error("Token missing");

      await logoutUserAPI(token); // call backend to set status inactive

      // Clear localStorage + Redux state
      localStorage.removeItem("user");
      dispatch(logout());
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

// --------------- SLICE ----------------
=======
>>>>>>> 329ce0e6b3e75704cf34199b59365749b974fc93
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
<<<<<<< HEAD
=======
      localStorage.removeItem("user");
>>>>>>> 329ce0e6b3e75704cf34199b59365749b974fc93
      state.user = null;
    },
  },

  extraReducers: (builder) => {
    builder
<<<<<<< HEAD
      // LOGIN
=======
      // ✅ LOGIN
>>>>>>> 329ce0e6b3e75704cf34199b59365749b974fc93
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

<<<<<<< HEAD
      // SIGNUP
=======
      // ✅ REGISTER
>>>>>>> 329ce0e6b3e75704cf34199b59365749b974fc93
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
<<<<<<< HEAD
      })

      // LOGOUT
      .addCase(logoutUser.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.status = "succeeded";
        state.user = null;
      })
      .addCase(logoutUser.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
=======
>>>>>>> 329ce0e6b3e75704cf34199b59365749b974fc93
      });
  },
});

export const { logout } = authSlice.actions;
export default authSlice.reducer;

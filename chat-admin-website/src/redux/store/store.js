import { configureStore } from "@reduxjs/toolkit";
import authReducer from "../../redux/auth/authSlice";
import formReducer from "../form/reducer";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    form: formReducer,
  },
});

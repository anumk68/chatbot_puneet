import express from "express";
const router = express.Router();
<<<<<<< HEAD
import {
  signup,
  login,
  logout,
  forgotPassword,
  resetPassword,
} from "../controllers/authController.js";
import { verifyToken } from "../middleware/authMiddleware.js";

router.post("/signup", signup);
router.post("/login", login);
router.post("/logout", verifyToken, logout);

router.post("/forgot-password", forgotPassword);
router.post("/reset-password", resetPassword);
=======

import { signup, login, logout } from "../controllers/authController.js";
import { verifyToken } from "../middleware/authMiddleware.js";

router.post("/signup", signup); 
router.post("/login", login);
router.post("/logout", verifyToken, logout);

>>>>>>> 329ce0e6b3e75704cf34199b59365749b974fc93
export default router;

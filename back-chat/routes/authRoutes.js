import express from "express";
const router = express.Router();

import { signup, login, logout } from "../controllers/authController.js";
import { verifyToken } from "../middleware/authMiddleware.js";

router.post("/signup", signup); 
router.post("/login", login);
router.post("/logout", verifyToken, logout);

export default router;

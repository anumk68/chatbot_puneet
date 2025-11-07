import express from "express";
import AuthController from "../controllers/AuthController.js";
import authMiddleware from "../middleware/auth.js";

const router = express.Router();

// Public Routes
router.post("/register", AuthController.register);
router.post("/login", AuthController.login);

// Protected Routes
router.post("/logout", authMiddleware, AuthController.logout);
router.get("/user/:id", authMiddleware, AuthController.getUserById);
router.get("/user", authMiddleware, AuthController.getUser);
router.post("/user/status", authMiddleware, AuthController.updateStatus);

export default router;

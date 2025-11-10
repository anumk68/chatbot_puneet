import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import db from "../config/db.js";
import UserModel from "../models/userModel.js";
import nodemailer from "nodemailer";

// ---------------- SIGNUP ----------------
export const signup = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    // Check if user already exists
    const existing = await UserModel.findByEmail(db, email);
    if (existing)
      return res.status(400).json({ message: "User already exists" });

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Generate unique chatbot id
    const chatbot_id = `CHAT_${Math.random()
      .toString(36)
      .substring(2, 6)
      .toUpperCase()}`;

    // Create user in DB
    const userId = await UserModel.createUser(db, {
      name,
      email,
      password: hashedPassword,
      role,
      chatbot_id,
      status: "inactive",
    });

    res.status(201).json({
      message: "Signup successful",
      chatbot_id,
      email,
      name,
      role,
    });
  } catch (err) {
    console.error("SIGNUP ERROR:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// ---------------- LOGIN ----------------
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find user by email
    const user = await UserModel.findByEmail(db, email);
    if (!user) return res.status(404).json({ message: "User not found" });

    // Compare password
    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(400).json({ message: "Invalid password" });

    // Update status
    await db.query("UPDATE users SET status = 'active' WHERE id = ?", [
      user.id,
    ]);

    // Generate JWT
    const token = jwt.sign(
      { id: user.id, role: user.role, chatbot_id: user.chatbot_id },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.json({
      message: "Login successful",
      token,
      email: user.email,
      name: user.name,
      role: user.role,
      chatbot_id: user.chatbot_id,
    });
  } catch (err) {
    console.error("LOGIN ERROR:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// ---------------- LOGOUT ----------------
export const logout = async (req, res) => {
  try {
    // JWT middleware se user info
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ message: "Unauthorized" });

    // DB update
    const [result] = await db.query(
      "UPDATE users SET status = 'inactive' WHERE id = ?",
      [userId]
    );

    console.log("Logout DB result:", result); // debug

    res.json({ message: "Logout successful!" });
  } catch (err) {
    console.error("LOGOUT ERROR:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// ---------------- FORGOT PASSWORD ----------------
export const forgotPassword = async (req, res) => {
  const { email } = req.body;

  try {
    // 1. Find user by email
    const user = await UserModel.findByEmail(db, email);
    if (!user)
      return res
        .status(404)
        .json({ success: false, message: "User not found" });

    // 2. Generate reset token
    const resetToken = crypto.randomBytes(32).toString("hex");
    const resetExpire = Date.now() + 3600000; // 1 hour

    // 3. Save token + expire in DB
    const sql =
      "UPDATE users SET reset_token = ?, reset_expire = ? WHERE id = ?";
    await db.query(sql, [resetToken, resetExpire, user.id]);

    // 4. Prepare email
    const resetLink = `http://localhost:5173/reset-password?token=${resetToken}&email=${user.email}`;

    // 5. Send email
    const transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      port: process.env.EMAIL_PORT,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    const mailOptions = {
      from: `"Support" <${process.env.EMAIL_USER}>`,
      to: user.email,
      subject: "Password Reset Link",
      html: `
        <p>Hello ${user.name},</p>
        <p>You requested a password reset. Click the link below to reset your password:</p>
        <a href="${resetLink}">${resetLink}</a>
        <p>This link will expire in 1 hour.</p>
      `,
    };

    await transporter.sendMail(mailOptions);

    res.json({ success: true, message: "Reset link sent to your email" });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      success: false,
      message: "Something went wrong. Please check your email and try again.",
    });
  }
};

// ---------------- RESET PASSWORD ----------------
export const resetPassword = async (req, res) => {
  const { token, email, password } = req.body;

  try {
    const sql =
      "SELECT id, reset_token, reset_expire FROM users WHERE email = ?";
    const [user] = await db.query(sql, [email]);

    if (!user || user.reset_token !== token || user.reset_expire < Date.now()) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid or expired token" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const updateSql =
      "UPDATE users SET password = ?, reset_token = NULL, reset_expire = NULL WHERE id = ?";
    await db.query(updateSql, [hashedPassword, user.id]);

    res.json({
      success: true,
      message: "Password has been reset successfully",
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

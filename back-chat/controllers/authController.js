import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import db from "../config/db.js";
import UserModel from "../models/userModel.js";
import { generateChatbotId } from "../utils/generateChatbotId.js";

export const signup = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    const existing = await UserModel.findByEmail(db, email);
    if (existing) {
      return res.status(400).json({ message: "Email already exists" });
    }

    const hashed = await bcrypt.hash(password, 10);

    const chatbot_id =
      role === "admin" ? generateChatbotId() : null;

    await UserModel.createUser(db, {
      name,
      email,
      password: hashed,
      role: role || "admin",
      status: "inactive",
      chatbot_id,
    });

    res.json({
      message: "Signup successful!",
      chatbot_id: chatbot_id || undefined,
    });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err });
  }
};


export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await UserModel.findByEmail(db, email);
    if (!user) return res.status(404).json({ message: "User not found" });

    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(400).json({ message: "Invalid password" });

    // ✅ Login successful → status active karo
    await db.query("UPDATE users SET status = 'active' WHERE id = ?", [user.id]);

    const token = jwt.sign(
      { id: user.id, role: user.role, chatbot_id: user.chatbot_id },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.json({ message: "Login successful", token });

  }catch (err) {
  console.error("🔥 LOGIN ERROR:", err);           
  return res.status(500).json({
    message: "Server error",
    error: err.message || err
  });
  }
};

export const logout = async (req, res) => {
  try {
    const userId = req.user.id;

    // ✅ User ko inactive kar do
    await db.query("UPDATE users SET status = 'inactive' WHERE id = ?", [
      userId,
    ]);

    res.json({ message: "Logout successful!" });

  } catch (err) {
    res.status(500).json({ message: "Server error", error: err });
  }
};

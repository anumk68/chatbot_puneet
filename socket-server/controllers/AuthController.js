import { getDB } from "../lib/db.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

class AuthController {
  // ✅ REGISTER
  static async register(req, res) {
    try {
      const db = getDB();
      const { name, email, password } = req.body;

      const hashed = await bcrypt.hash(password, 10);

      await db.query(
        `INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, 'owner')`,
        [name, email, hashed]
      );

      res.json({ success: true, message: "User registered" });
    } catch (err) {
      console.error(err);
      res.status(500).json({ success: false, message: "Server error" });
    }
  }

  // ✅ LOGIN
  static async login(req, res) {
    try {
      const db = getDB();
      const { email, password } = req.body;

      const [rows] = await db.query(`SELECT * FROM users WHERE email = ?`, [
        email,
      ]);

      if (!rows.length)
        return res.json({ success: false, message: "Invalid email" });

      const user = rows[0];

      const ok = await bcrypt.compare(password, user.password);
      if (!ok)
        return res.json({ success: false, message: "Invalid password" });

      const token = jwt.sign(
        { id: user.id, email: user.email },
        process.env.JWT_SECRET || "secret123",
        { expiresIn: "7d" }
      );

      res.json({
        success: true,
        message: "Login successful",
        token,
        user,
      });
    } catch (err) {
      console.error(err);
      res.status(500).json({ success: false, message: "Server error" });
    }
  }

  // ✅ LOGOUT
  static async logout(req, res) {
    try {
      res.json({ success: true, message: "Logged out" });
    } catch (err) {
      res.status(500).json({ success: false, message: "Server error" });
    }
  }

  // ✅ GET USER USING TOKEN
  static async getUser(req, res) {
    try {
      const db = getDB();
      const userId = req.user.id;

      const [rows] = await db.query(`SELECT id, name, email, role, status FROM users WHERE id = ?`, [
        userId,
      ]);

      res.json({ success: true, user: rows[0] });
    } catch (err) {
      console.error(err);
      res.status(500).json({ success: false, message: "Server error" });
    }
  }

  // ✅ GET USER BY ID
  static async getUserById(req, res) {
    try {
      const db = getDB();
      const { id } = req.params;

      const [rows] = await db.query(
        `SELECT id, name, email, role, status FROM users WHERE id = ?`,
        [id]
      );

      res.json({ success: true, user: rows[0] });
    } catch (err) {
      console.error(err);
      res.status(500).json({ success: false, message: "Server error" });
    }
  }

  // ✅ UPDATE ONLINE/OFFLINE
  static async updateStatus(req, res) {
    try {
      const db = getDB();
      const userId = req.user.id;
      const { status } = req.body;

      await db.query(`UPDATE users SET status = ? WHERE id = ?`, [
        status,
        userId,
      ]);

      res.json({ success: true, message: "Status updated" });
    } catch (err) {
      console.error(err);
      res.status(500).json({ success: false, message: "Server error" });
    }
  }
}

export default AuthController;

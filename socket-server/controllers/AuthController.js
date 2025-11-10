import { getDB } from "../lib/db.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

class AuthController {
<<<<<<< HEAD
  //  REGISTER
=======
  // ✅ REGISTER
>>>>>>> 329ce0e6b3e75704cf34199b59365749b974fc93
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

<<<<<<< HEAD
  //  LOGIN
=======
  // ✅ LOGIN
>>>>>>> 329ce0e6b3e75704cf34199b59365749b974fc93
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
<<<<<<< HEAD
      if (!ok) return res.json({ success: false, message: "Invalid password" });
=======
      if (!ok)
        return res.json({ success: false, message: "Invalid password" });
>>>>>>> 329ce0e6b3e75704cf34199b59365749b974fc93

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

<<<<<<< HEAD
  //  LOGOUT
=======
  // ✅ LOGOUT
>>>>>>> 329ce0e6b3e75704cf34199b59365749b974fc93
  static async logout(req, res) {
    try {
      res.json({ success: true, message: "Logged out" });
    } catch (err) {
      res.status(500).json({ success: false, message: "Server error" });
    }
  }

<<<<<<< HEAD
  //  GET USER USING TOKEN
=======
  // ✅ GET USER USING TOKEN
>>>>>>> 329ce0e6b3e75704cf34199b59365749b974fc93
  static async getUser(req, res) {
    try {
      const db = getDB();
      const userId = req.user.id;

<<<<<<< HEAD
      const [rows] = await db.query(
        `SELECT id, name, email, role, status FROM users WHERE id = ?`,
        [userId]
      );
=======
      const [rows] = await db.query(`SELECT id, name, email, role, status FROM users WHERE id = ?`, [
        userId,
      ]);
>>>>>>> 329ce0e6b3e75704cf34199b59365749b974fc93

      res.json({ success: true, user: rows[0] });
    } catch (err) {
      console.error(err);
      res.status(500).json({ success: false, message: "Server error" });
    }
  }

<<<<<<< HEAD
  //  GET USER BY ID
=======
  // ✅ GET USER BY ID
>>>>>>> 329ce0e6b3e75704cf34199b59365749b974fc93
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

<<<<<<< HEAD
  //  UPDATE ONLINE/OFFLINE
=======
  // ✅ UPDATE ONLINE/OFFLINE
>>>>>>> 329ce0e6b3e75704cf34199b59365749b974fc93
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

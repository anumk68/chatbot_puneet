import { getDB } from "../lib/db.js";

class PrechatController {
  static async index(req, res) {
    try {
      const db = getDB();

      const [rows] = await db.query(
        `SELECT * FROM prechat_data ORDER BY id DESC`
      );

      res.json({ success: true, data: rows });
    } catch (err) {
      console.error(err);
      res.status(500).json({ success: false, message: "Server error" });
    }
  }

  static async getFormStatus(req, res) {
    try {
      const db = getDB();

      const [rows] = await db.query(
        `SELECT * FROM form_status LIMIT 1`
      );

      res.json({ success: true, form_status: rows[0] || null });
    } catch (err) {
      console.error(err);
      res.status(500).json({ success: false, message: "Server error" });
    }
  }
}

export default PrechatController;

import { getDB } from "../lib/db.js";

class WebsiteController {
  static async store(req, res) {
    try {
      const db = getDB();

      const { name, url, chatbot_id } = req.body;

      await db.query(
        `INSERT INTO websites (name, url, chatbot_id, created_at) VALUES (?, ?, ?, NOW())`,
        [name, url, chatbot_id]
      );

      res.json({ success: true, message: "Website added" });
    } catch (err) {
      console.error(err);
      res.status(500).json({ success: false, message: "Server error" });
    }
  }

  static async getWebsites(req, res) {
    try {
      const db = getDB();

      const [rows] = await db.query(`SELECT * FROM websites ORDER BY id DESC`);

      res.json({ success: true, websites: rows });
    } catch (err) {
      console.error(err);
      res.status(500).json({ success: false, message: "Server error" });
    }
  }

  static async deleteWebsite(req, res) {
    try {
      const db = getDB();

      const { id } = req.params;

      await db.query(`DELETE FROM websites WHERE id = ?`, [id]);

      res.json({ success: true, message: "Deleted" });
    } catch (err) {
      console.error(err);
      res.status(500).json({ success: false, message: "Server error" });
    }
  }
}

export default WebsiteController;
  
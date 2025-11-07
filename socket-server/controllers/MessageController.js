import { db } from "../lib/db.js";

class MessageController {
  static async store(req, res) {
    try {
      const { conversation_id, sender_id, body, type = 'text' } = req.body;
      const [result] = await db.query(
        `INSERT INTO messages (conversation_id, sender_id, body, type, created_at) VALUES (?, ?, ?, ?, NOW())`,
        [conversation_id, sender_id, body, type]
      );

      // update conversation last_activity
      await db.query(`UPDATE conversations SET last_activity = NOW() WHERE id = ?`, [conversation_id]);

      res.json({ success: true, id: result.insertId });
    } catch (err) {
      console.error(err);
      res.status(500).json({ success: false, message: "Server error" });
    }
  }
}

export default MessageController;

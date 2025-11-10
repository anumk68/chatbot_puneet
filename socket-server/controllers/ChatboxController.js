import { db } from "../lib/db.js";

class ChatboxController {
  static async updateColor(req, res) {
    try {
      const chatbotId = req.params.chatbotId;
      const { color } = req.body;
      await db.query(
        `INSERT INTO chatbox_settings (chatbot_id, setting_key, setting_value) 
         VALUES (?, 'color', ?) 
         ON DUPLICATE KEY UPDATE setting_value = ?`,
        [chatbotId, color, color]
      );
      res.json({ success: true, message: "Color updated" });
    } catch (err) {
      console.error(err);
      res.status(500).json({ success: false, message: "Server error" });
    }
  }

  static async getColor(req, res) {
    try {
      const chatbotId = req.params.chatbotId;
      const [rows] = await db.query(
        `SELECT setting_value FROM chatbox_settings WHERE chatbot_id = ? AND setting_key = 'color' LIMIT 1`,
        [chatbotId]
      );
      res.json({ success: true, color: rows[0]?.setting_value || null });
    } catch (err) {
      console.error(err);
      res.status(500).json({ success: false, message: "Server error" });
    }
  }

  static async updateName(req, res) {
    try {
      const chatbotId = req.params.chatbotId;
      const { name } = req.body;
      await db.query(
        `INSERT INTO chatbox_settings (chatbot_id, setting_key, setting_value) 
         VALUES (?, 'name', ?) 
         ON DUPLICATE KEY UPDATE setting_value = ?`,
        [chatbotId, name, name]
      );
      res.json({ success: true, message: "Name updated" });
    } catch (err) {
      console.error(err);
      res.status(500).json({ success: false, message: "Server error" });
    }
  }

  static async getName(req, res) {
    try {
      const chatbotId = req.params.chatbotId;
      const [rows] = await db.query(
        `SELECT setting_value FROM chatbox_settings WHERE chatbot_id = ? AND setting_key = 'name' LIMIT 1`,
        [chatbotId]
      );
      res.json({ success: true, name: rows[0]?.setting_value || null });
    } catch (err) {
      console.error(err);
      res.status(500).json({ success: false, message: "Server error" });
    }
  }
}

export default ChatboxController;

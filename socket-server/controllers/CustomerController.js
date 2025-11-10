import { db } from "../lib/db.js";

class CustomerController {
  static async setOnline(req, res) {
    try {
      const { chatbot_id, customer_id } = req.body;
      await db.query(
        `UPDATE conversations SET customer_status = 'online', last_activity = NOW() WHERE chatbot_id = ? AND user_one = ?`,
        [chatbot_id, customer_id]
      );
      res.json({ success: true, status: "online" });
    } catch (err) {
      console.error(err);
      res.status(500).json({ success: false, message: "Server error" });
    }
  }

  static async setOffline(req, res) {
    try {
      const { chatbot_id, customer_id } = req.body;
      await db.query(
        `UPDATE conversations SET customer_status = 'offline', last_activity = NOW() WHERE chatbot_id = ? AND user_one = ?`,
        [chatbot_id, customer_id]
      );
      res.json({ success: true, status: "offline" });
    } catch (err) {
      console.error(err);
      res.status(500).json({ success: false, message: "Server error" });
    }
  }
}

export default CustomerController;

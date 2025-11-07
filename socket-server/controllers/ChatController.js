import { db } from "../lib/db.js";

class ChatController {
  // create or return existing conversation for customer
  static async createConversation(req, res) {
    try {
      const chatbotId = req.params.chatbotId;
      const { user_one, user_two, metadata } = req.body; // user_one = customer, user_two = agent or null

      // check existing
      const [existing] = await db.query(
        `SELECT * FROM conversations WHERE chatbot_id = ? AND user_one = ? LIMIT 1`,
        [chatbotId, user_one]
      );

      if (existing.length > 0) {
        return res.json({ success: true, conversation: existing[0] });
      }

      // create
      const [result] = await db.query(
        `INSERT INTO conversations (chatbot_id, user_one, user_two, customer_status, last_activity, created_at) VALUES (?, ?, ?, 'online', NOW(), NOW())`,
        [chatbotId, user_one, user_two || null]
      );

      const convoId = result.insertId;
      const [rows] = await db.query(`SELECT * FROM conversations WHERE id = ?`, [convoId]);

      res.json({ success: true, conversation: rows[0] });
    } catch (err) {
      console.error(err);
      res.status(500).json({ success: false, message: "Server error" });
    }
  }

  static async userConversations(req, res) {
    try {
      const chatbotId = req.params.chatbotId;
      const userId = req.query.user_id; // optional filter

      let q = `SELECT * FROM conversations WHERE chatbot_id = ? ORDER BY last_activity DESC`;
      const params = [chatbotId];
      if (userId) {
        q = `SELECT * FROM conversations WHERE chatbot_id = ? AND (user_one = ? OR user_two = ?) ORDER BY last_activity DESC`;
        params.push(userId, userId);
      }

      const [rows] = await db.query(q, params);
      res.json({ success: true, conversations: rows });
    } catch (err) {
      console.error(err);
      res.status(500).json({ success: false, message: "Server error" });
    }
  }

  static async getConversationById(req, res) {
    try {
      const { id } = req.params;
      const [rows] = await db.query(`SELECT * FROM conversations WHERE id = ?`, [id]);
      res.json({ success: true, conversation: rows[0] || null });
    } catch (err) {
      console.error(err);
      res.status(500).json({ success: false, message: "Server error" });
    }
  }

  static async assignAgent(req, res) {
    try {
      const chatbotId = req.params.chatbotId;
      const { conversation_id, agent_id } = req.body;

      await db.query(
        `UPDATE conversations SET user_two = ?, last_activity = NOW() WHERE id = ? AND chatbot_id = ?`,
        [agent_id, conversation_id, chatbotId]
      );

      res.json({ success: true, message: "Agent assigned" });
    } catch (err) {
      console.error(err);
      res.status(500).json({ success: false, message: "Server error" });
    }
  }

  static async allConversationsWithMessages(req, res) {
    try {
      const chatbotId = req.params.chatbotId;
      const [conversations] = await db.query(
        `SELECT * FROM conversations WHERE chatbot_id = ? ORDER BY last_activity DESC`,
        [chatbotId]
      );

      // attach last message / messages count (simple example)
      const convoIds = conversations.map(c => c.id);
      let messages = [];
      if (convoIds.length > 0) {
        const [msgRows] = await db.query(
          `SELECT * FROM messages WHERE conversation_id IN (${convoIds.map(()=>'?').join(',')}) ORDER BY created_at DESC`,
          convoIds
        );
        messages = msgRows;
      }

      // group messages by conversation
      const convoMap = {};
      messages.forEach(m => {
        if (!convoMap[m.conversation_id]) convoMap[m.conversation_id] = [];
        convoMap[m.conversation_id].push(m);
      });

      const response = conversations.map(c => ({
        ...c,
        messages: convoMap[c.id] || []
      }));

      res.json({ success: true, conversations: response });
    } catch (err) {
      console.error(err);
      res.status(500).json({ success: false, message: "Server error" });
    }
  }

  static async getMessages(req, res) {
    try {
      const conversation_id = req.params.conversation_id;
      const [rows] = await db.query(
        `SELECT * FROM messages WHERE conversation_id = ? ORDER BY created_at ASC`,
        [conversation_id]
      );
      res.json({ success: true, messages: rows });
    } catch (err) {
      console.error(err);
      res.status(500).json({ success: false, message: "Server error" });
    }
  }

  static async sendMessage(req, res) {
    try {
      // optional wrapper to insert message and update conversation last_activity
      const chatbotId = req.params.chatbotId;
      const { conversation_id, sender_id, body, type = 'text' } = req.body;

      await db.query(
        `INSERT INTO messages (conversation_id, sender_id, body, type, created_at) VALUES (?, ?, ?, ?, NOW())`,
        [conversation_id, sender_id, body, type]
      );

      await db.query(
        `UPDATE conversations SET last_activity = NOW() WHERE id = ? AND chatbot_id = ?`,
        [conversation_id, chatbotId]
      );

      res.json({ success: true, message: "Message sent" });
    } catch (err) {
      console.error(err);
      res.status(500).json({ success: false, message: "Server error" });
    }
  }

  // customer status for conversation
  static async customerStatus(req, res) {
    try {
      const { conversationId } = req.params;
      const [rows] = await db.query(`SELECT customer_status FROM conversations WHERE id = ? LIMIT 1`, [conversationId]);
      res.json({ success: true, status: rows[0]?.customer_status || 'offline' });
    } catch (err) {
      console.error(err);
      res.status(500).json({ success: false, message: "Server error" });
    }
  }
}

export default ChatController;

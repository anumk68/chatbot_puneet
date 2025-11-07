// backend/routes/messagesRouter.js
import express from "express";

const createMessagesRouter = (db, io) => {
  const router = express.Router();

  /* ======================================================
     1️⃣ GET ALL MESSAGES FOR A CONVERSATION
  ====================================================== */
  router.get("/:conversationId", async (req, res) => {
    const { conversationId } = req.params;

    try {
      const [messages] = await db.query(
        `
        SELECT 
          m.*, 
          CASE 
            WHEN m.sender_type = 'agent' THEN u.name
            WHEN m.sender_type = 'customer' THEN c.name
            ELSE 'System'
          END AS sender_name
        FROM messages m
        LEFT JOIN users u 
          ON m.sender_id = u.id AND m.sender_type = 'agent'
        LEFT JOIN customers c 
          ON m.sender_id = c.id AND m.sender_type = 'customer'
        WHERE m.conversation_id = ?
        ORDER BY m.created_at ASC
        `,
        [conversationId]
      );

      res.json({ success: true, data: messages });
    } catch (error) {
      console.error(" Error fetching messages:", error);
      res.status(500).json({ success: false, message: error.message });
    }
  });

  /* ======================================================
     2️⃣ SEND A MESSAGE
  ====================================================== */
router.post("/send", async (req, res) => {
  try {
    const { conversation_id, message, sender_id, sender_type } = req.body;

    if (!conversation_id || !message || !sender_id || !sender_type) {
      return res.status(400).json({
        success: false,
        message: "Missing fields",
      });
    }

    // 1️⃣ Save message in DB
    const [result] = await db.query(
      `INSERT INTO messages (conversation_id, sender_id, sender_type, message, created_at)
       VALUES (?, ?, ?, ?, NOW())`,
      [conversation_id, sender_id, sender_type, message]
    );

    // 2️⃣ Fetch message with sender name
    const [rows] = await db.query(
      `SELECT 
         m.*, 
         CASE 
           WHEN m.sender_type = 'agent' THEN u.name
           WHEN m.sender_type = 'customer' THEN c.name
           ELSE 'System'
         END AS sender_name
       FROM messages m
       LEFT JOIN users u ON m.sender_id = u.id AND m.sender_type = 'agent'
       LEFT JOIN customers c ON m.sender_id = c.id AND m.sender_type = 'customer'
       WHERE m.id = ?`,
      [result.insertId]
    );

    const newMessage = rows[0];

    //  Convert MySQL DATETIME → ISO format (fix Invalid Date)
    newMessage.created_at = new Date(newMessage.created_at).toISOString();

    // 3️⃣ Emit to conversation room
    io.to(`conversation_${conversation_id}`).emit("new_message", newMessage);

    // 4️⃣ Send response
    res.json({
      success: true,
      data: newMessage,
    });
  } catch (err) {
    console.error(" Error sending message:", err);
    res.status(500).json({
      success: false,
      message: "Failed to send message",
      error: err.message,
    });
  }
});


  //  Test route
  router.get("/", (req, res) => res.send(" Messages API running"));

  return router;
};

export default createMessagesRouter;

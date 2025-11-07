import express from "express";

const createConversationsRouter = (db, io, connectedAgents) => {
  const router = express.Router();

  /* ======================================================
     1️⃣ GET OR CREATE CONVERSATION (CUSTOMER COMES ONLINE)
  ====================================================== */
  router.get("/:chatbotId/get-conversation", async (req, res) => {
    const { chatbotId } = req.params;
    const { temp_user_id, name, email } = req.query;

    if (!temp_user_id)
      return res
        .status(400)
        .json({ success: false, message: "Missing temp_user_id" });

    try {
      // 🔍 Check if conversation exists
      const [conversation] = await db.query(
        `SELECT * FROM conversations WHERE chatbot_id = ? AND user_one = ? LIMIT 1`,
        [chatbotId, temp_user_id]
      );

      let convoId;
      if (conversation.length === 0) {
        // 🆕 Create new conversation
        const [insert] = await db.query(
          `INSERT INTO conversations (
            chatbot_id, user_one, user_two, assigned_agent_id, customer_status, last_activity, created_at, updated_at
          ) VALUES (?, ?, NULL, NULL, 'online', NOW(), NOW(), NOW())`,
          [chatbotId, temp_user_id]
        );
        convoId = insert.insertId;
      } else {
        convoId = conversation[0].id;
        await db.query(
          `UPDATE conversations 
           SET customer_status='online', last_activity=NOW(), updated_at=NOW() 
           WHERE id=?`,
          [convoId]
        );
      }

      //  Upsert into online_customers
      await db.query(
        `INSERT INTO online_customers (chatbot_id, temp_user_id, name, email, status, updated_at)
         VALUES (?, ?, ?, ?, 'online', NOW())
         ON DUPLICATE KEY UPDATE 
           name = VALUES(name),
           email = VALUES(email),
           status = 'online',
           updated_at = NOW()`,
        [chatbotId, temp_user_id, name || "Guest User", email || "guest@example.com"]
      );

      // 🔔 Notify agents (real-time update)
      await sendUpdatedOnlineCustomers(io, db, chatbotId);

      res.json({
        success: true,
        data: { id: convoId, temp_user_id, chatbot_id: chatbotId },
      });
    } catch (err) {
      console.error(" get-conversation error:", err);
      res.status(500).json({ success: false, message: "Server error" });
    }
  });

  /* ======================================================
     2️⃣ GET ONLINE CUSTOMERS (FIXED)
  ====================================================== */
  router.get("/:chatbotId/online-customers", async (req, res) => {
    try {
      const { chatbotId } = req.params;

      const [rows] = await db.query(
        `SELECT temp_user_id, name, email, status, updated_at
         FROM online_customers
         WHERE chatbot_id = ? AND status = 'online'
         ORDER BY updated_at DESC`,
        [chatbotId]
      );

      //  Explicitly check for array response
      if (!Array.isArray(rows))
        return res.json({ success: true, data: [] });

      res.json({ success: true, data: rows });
    } catch (err) {
      console.error(" online-customers error:", err);
      res.status(500).json({ success: false, message: "Internal server error" });
    }
  });

  /* ======================================================
     3️⃣ CUSTOMER GOES OFFLINE
  ====================================================== */
  router.patch("/:chatbot_id/customer-offline/:temp_user_id", async (req, res) => {
    const { chatbot_id, temp_user_id } = req.params;
    try {
      await db.execute(
        "UPDATE online_customers SET status='offline', updated_at=NOW() WHERE chatbot_id=? AND temp_user_id=?",
        [chatbot_id, temp_user_id]
      );
      await db.execute(
        "UPDATE conversations SET customer_status='offline', updated_at=NOW(), last_activity=NOW() WHERE chatbot_id=? AND user_one=?",
        [chatbot_id, temp_user_id]
      );

      io.emit("customer_status_update", {
        chatbot_id,
        temp_user_id,
        status: "offline",
      });

      await sendUpdatedOnlineCustomers(io, db, chatbot_id);
      res.json({ success: true, message: "Customer marked offline" });
    } catch (err) {
      console.error(" customer-offline error:", err);
      res.status(500).json({ success: false, message: "Server error" });
    }
  });

/* ======================================================
   4️⃣ ASSIGN AGENT TO CUSTOMER (with old messages + notification)
====================================================== */
router.post("/:chatbot_id/assign-agent", async (req, res) => {
  try {
    const { chatbot_id } = req.params;
    const { temp_user_id, agent_id, agent_name } = req.body;

    if (!chatbot_id || !temp_user_id || !agent_id)
      return res.status(400).json({ success: false, message: "Missing fields" });

    const timestamp = new Date();

    // 🔍 Check existing conversation
    const [existing] = await db.execute(
      "SELECT * FROM conversations WHERE chatbot_id=? AND user_one=?",
      [chatbot_id, temp_user_id]
    );

    let convId;
    if (existing.length > 0) {
      convId = existing[0].id;
      await db.execute(
        `UPDATE conversations 
         SET user_two=?, assigned_agent_id=?, updated_at=?, 
             customer_status='online', last_activity=? 
         WHERE id=?`,
        [agent_name || agent_id, agent_id, timestamp, timestamp, convId]
      );
    } else {
      const [insert] = await db.execute(
        `INSERT INTO conversations 
         (chatbot_id, user_one, user_two, assigned_agent_id, created_at, updated_at, 
          customer_status, last_activity)
         VALUES (?, ?, ?, ?, ?, ?, 'online', ?)`,
        [chatbot_id, temp_user_id, agent_name || agent_id, agent_id, timestamp, timestamp, timestamp]
      );
      convId = insert.insertId;
    }

    //  Update online customer table
    await db.execute(
      `UPDATE online_customers 
       SET status='online', updated_at=NOW()
       WHERE chatbot_id=? AND temp_user_id=?`,
      [chatbot_id, temp_user_id]
    );

    // 🔄 Fetch updated conversation
    const [updated] = await db.execute("SELECT * FROM conversations WHERE id=?", [convId]);
    const conversation = updated[0];

    // 💬 Fetch all previous messages of that customer
    const [messages] = await db.execute(
      "SELECT * FROM messages WHERE chatbot_id=? AND temp_user_id=? ORDER BY created_at ASC",
      [chatbot_id, temp_user_id]
    );

    // 🔔 Notify assigned agent
    const agentSocketId = connectedAgents.get(agent_id);
  //  After sending assignment notification to agent
if (agentSocketId) {
  // 1️⃣ Notify assigned agent
  io.to(agentSocketId).emit("customer_assigned", {
    temp_user_id,
    conversation_id: conversation.id,
    message: `🧍‍♂️ New customer (${temp_user_id}) assigned to you.`,
    conversation,
  });
  console.log(` Sent assignment to agent ${agent_id}`);

  // 2️⃣ Fetch old messages for this customer
  const [oldMessages] = await db.execute(
    "SELECT * FROM messages WHERE chatbot_id=? AND temp_user_id=? ORDER BY created_at ASC",
    [chatbot_id, temp_user_id]
  );

  // 3️⃣ Send old messages to agent (if any)
  if (oldMessages.length > 0) {
    io.to(agentSocketId).emit("load_old_messages", {
      conversation_id: conversation.id,
      messages: oldMessages,
    });
    console.log(`📨 Sent ${oldMessages.length} old messages to agent ${agent_id}`);
  }
} else {
  console.log(`⚠️ Agent ${agent_id} not online.`);
}


    // 🔄 Update everyone’s online customer list
    await sendUpdatedOnlineCustomers(io, db, chatbot_id);

    res.json({ success: true, data: conversation });
  } catch (err) {
    console.error(" assign-agent error:", err);
    res.status(500).json({ success: false, message: "Server Error" });
  }
});

  /* ======================================================
     5️⃣ GET ASSIGNED PAIRS (FIXED)
  ====================================================== */
  router.get("/:chatbotId/assigned-pairs", async (req, res) => {
    const { chatbotId } = req.params;
    try {
      const [rows] = await db.execute(
        `SELECT 
          c.id,
          c.chatbot_id,
          c.user_one AS temp_user_id,
          oc.name AS customer_name,
          oc.email AS customer_email,
          c.user_two AS agent_name,
          c.assigned_agent_id,
          c.customer_status,
          c.last_activity
        FROM conversations c
        LEFT JOIN online_customers oc 
          ON c.chatbot_id = oc.chatbot_id AND c.user_one = oc.temp_user_id
        WHERE c.chatbot_id = ?
        AND (c.assigned_agent_id IS NOT NULL OR c.user_two IS NOT NULL)
        ORDER BY c.updated_at DESC`,
        [chatbotId]
      );

      res.json({ success: true, data: Array.isArray(rows) ? rows : [] });
    } catch (err) {
      console.error(" assigned-pairs error:", err);
      res.status(500).json({ success: false, message: "Server error" });
    }
  });

 
  // DELETE /:chatbot_id/delete-assigned/:id
  router.delete("/:chatbot_id/delete-assigned/:id", async (req, res) => {
    try {
      const { chatbot_id, id } = req.params;
 
      console.log("🗑️ Request to delete ID:", id, "Chatbot:", chatbot_id);
 
      const [result] = await db.execute(
        "DELETE FROM conversations WHERE id = ? AND chatbot_id = ?",
        [id, chatbot_id]
      );
 
      console.log("💾 Result:", result);
 
      if (result.affectedRows === 0) {
        return res.status(404).json({
          success: false,
          message: "No record found to delete.",
        });
      }
 
      res.json({
        success: true,
        message: " Assigned customer deleted successfully.",
      });
    } catch (err) {
      console.error(" Error deleting assigned pair:", err);
      res.status(500).json({ success: false, message: "Server error" });
    }
  });
 
  //  Get all conversations assigned to a specific agent
router.get("/agent/:agentId", async (req, res) => {
  const { agentId } = req.params;

  try {
    const [rows] = await db.execute(
      `SELECT c.*, 
              cu.name AS customer_name,
              cu.email AS customer_email
       FROM conversations c
       LEFT JOIN customers cu 
         ON cu.temp_user_id = c.user_one
       WHERE c.assigned_agent_id = ?
       ORDER BY c.updated_at DESC`,
      [agentId]
    );

    res.json({ success: true, data: rows });
  } catch (error) {
    console.error("Error fetching conversations:", error);
    res.status(500).json({ success: false, message: "Failed to fetch conversations" });
  }
});




  //  Test route
  router.get("/", (req, res) => res.send(" Conversations API running"));

  return router;
};

/* ======================================================
   🔧 Helper Function — Refresh Online Customers
====================================================== */
async function sendUpdatedOnlineCustomers(io, db, chatbot_id = null) {
  try {
    let query = `SELECT chatbot_id, temp_user_id, name, email, status 
                 FROM online_customers 
                 WHERE status='online'`;
    const params = [];

    if (chatbot_id) {
      query += " AND chatbot_id = ?";
      params.push(chatbot_id);
    }

    const [rows] = await db.execute(query, params);
    io.emit("online_customers_list", {
      chatbot_id,
      online_customers: rows || [],
    });
  } catch (err) {
    console.error("⚠️ sendUpdatedOnlineCustomers error:", err.message);
  }
}

export default createConversationsRouter;

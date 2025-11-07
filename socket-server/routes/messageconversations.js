// routes/conversations.js
import express from "express";

const router = express.Router();

export default (db) => {
  // 🔹 Get all conversations for an agent
  router.get("/:agentId", async (req, res) => {
    const { agentId } = req.params;
    try {
      const [rows] = await db.query(
        `SELECT * FROM conversations WHERE agent_id = ? ORDER BY updated_at DESC`,
        [agentId]
      );
      res.json(rows);
    } catch (err) {
      console.error("Error fetching conversations:", err);
      res.status(500).json({ error: "Failed to fetch conversations" });
    }
  });

  // 🔹 Create or get a conversation
  router.post("/start", async (req, res) => {
    const { customer_id, agent_id } = req.body;
    try {
      const [existing] = await db.query(
        `SELECT * FROM conversations WHERE customer_id = ? AND agent_id = ?`,
        [customer_id, agent_id]
      );

      if (existing.length > 0) {
        return res.json(existing[0]);
      }

      const [result] = await db.query(
        `INSERT INTO conversations (customer_id, agent_id, created_at, updated_at) VALUES (?, ?, NOW(), NOW())`,
        [customer_id, agent_id]
      );

      const [newConv] = await db.query(
        `SELECT * FROM conversations WHERE id = ?`,
        [result.insertId]
      );

      res.json(newConv[0]);
    } catch (err) {
      console.error("Error creating conversation:", err);
      res.status(500).json({ error: "Failed to create conversation" });
    }
  });

  return router;
};

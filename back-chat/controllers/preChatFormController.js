// controllers/prechatFormController.js
import db from "../config/db.js";

export const getPreChatStatus = async (req, res) => {
  const { chatbotId } = req.params;

  if (!chatbotId)
    return res
      .status(400)
      .json({ success: false, message: "chatbotId required" });

  try {
    const [rows] = await db.query(
      "SELECT chatbot_id, enabled FROM prechat_forms WHERE chatbot_id = ? LIMIT 1",
      [chatbotId]
    );

    if (rows.length === 0)
      return res
        .status(404)
        .json({ success: false, message: "Chatbot not found" });

    res.json({ success: true, enabled: rows[0].enabled === 1 });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// Toggle enable/disable
export const togglePreChatStatus = async (req, res) => {
  const { chatbot_id } = req.params;
  const { status } = req.body; // true/false

  try {
    const [result] = await db.query(
      "UPDATE prechat_forms SET enabled = ? WHERE chatbot_id = ?",
      [status, chatbot_id]
    );

    if (result.affectedRows === 0)
      return res
        .status(404)
        .json({ success: false, message: "Chatbot not found" });
    res.json({
      success: true,
      message: `Prechat form ${status ? "enabled" : "disabled"}`,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Database error" });
  }
};

// Save prechat form info
export const savePreChatForm = async (req, res) => {
  const { chatbot_id } = req.params;
  const { info, button_text, fields } = req.body;

  try {
    const [result] = await db.query(
      "UPDATE prechat_forms SET info = ?, button_text = ?, fields = ? WHERE chatbot_id = ?",
      [info, button_text, JSON.stringify(fields || []), chatbot_id]
    );

    if (result.affectedRows === 0)
      return res
        .status(404)
        .json({ success: false, message: "Chatbot not found" });
    res.json({ success: true, message: "Prechat form saved successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Database error" });
  }
};

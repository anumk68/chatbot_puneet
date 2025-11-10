// controllers/prechatFormController.js
import FormModel from "../models/Form.js";

// GET /api/prechat/form/:chatbotId
export const getPreChatForm = async (req, res) => {
  const { chatbotId } = req.params;
  try {
    const form = await FormModel.getFormByChatbotId(chatbotId);
    if (!form) return res.status(404).json({ success: false, message: "Chatbot not found" });

    res.json({
      success: true,
      form: {
        info: form.info,
        button_text: form.button_text,
        status: form.status === 1 || form.status === "enabled",
        fields: form.fields || [],
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// POST /api/prechat/form/:chatbotId/save
export const savePreChatForm = async (req, res) => {
  const { chatbotId } = req.params;
  const { info, button_text, fields } = req.body;

  try {
    const result = await FormModel.saveForm({
      chatbot_id: chatbotId,
      info,
      button_text,
      fields,
    });

    res.json(result);
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// POST /api/prechat/form/:chatbotId/status
export const togglePreChatStatus = async (req, res) => {
  const { chatbotId } = req.params;
  const { status } = req.body; // true / false

  try {
    const result = await FormModel.updateFormStatus(chatbotId, status ? 1 : 0);
    res.json({ success: true, message: `Form ${status ? "enabled" : "disabled"}` });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

import express from "express";
import {
  getPreChatStatus,
  togglePreChatStatus,
  savePreChatForm,
} from "../controllers/preChatFormController.js";

const router = express.Router();
// GET prechat form status
router.get("/prechat/form/status/:chatbotId", getPreChatStatus);

// Toggle enable/disable
router.post("/prechat/form/status/:chatbotId", togglePreChatStatus);

// Save form
router.post("/prechat/form/save/:chatbotId", savePreChatForm);

export default router;

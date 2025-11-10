import express from "express";
import { getPreChatForm, togglePreChatStatus, savePreChatForm } from "../controllers/prechatFormController.js";

const router = express.Router();

router.get("/prechat/form/:chatbotId", getPreChatForm);
router.post("/prechat/form/:chatbotId/save", savePreChatForm);
router.post("/prechat/form/:chatbotId/status", togglePreChatStatus);

export default router;

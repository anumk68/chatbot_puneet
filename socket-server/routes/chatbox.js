import express from "express";
import ChatboxController from "../controllers/ChatboxController.js";

const router = express.Router({ mergeParams: true });

// mergeParams true so req.params.chatbotId available
router.post("/chatbox/color/update", ChatboxController.updateColor);
router.get("/chatbox/color", ChatboxController.getColor);
router.post("/chatbox/name/update", ChatboxController.updateName);
router.get("/chatbox/name", ChatboxController.getName);

export default router;

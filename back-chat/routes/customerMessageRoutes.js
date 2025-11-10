import express from "express";
import { handleCustomerMessage,saveCustomerData } from "../controllers/customerMessageController.js";

const router = express.Router();

// Save customer pre-chat data
router.post("/:chatbotId/customer-data", saveCustomerData);


// POST customer message
router.post("/customer-message", handleCustomerMessage);

export default router;

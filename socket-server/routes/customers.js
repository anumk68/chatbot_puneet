import express from "express";
import CustomerController from "../controllers/CustomerController.js";

const router = express.Router();

router.post("/customer/online", CustomerController.setOnline);
router.post("/customer/offline", CustomerController.setOffline);

export default router;

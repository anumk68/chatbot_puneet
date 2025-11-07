import express from "express";
import PrechatController from "../controllers/PrechatController.js";

const router = express.Router();

router.get("/prechatdata", PrechatController.index);
router.get("/form-status", PrechatController.getFormStatus);

export default router;

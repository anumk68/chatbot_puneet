import express from "express";
import WebsiteController from "../controllers/WebsiteController.js";
import auth from "../middleware/auth.js"; // if you want protect some routes

const router = express.Router();

router.post("/websites", WebsiteController.store);
router.get("/get-websites", WebsiteController.getWebsites);
router.delete("/websites/:id", WebsiteController.deleteWebsite);

export default router;

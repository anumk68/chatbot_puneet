// socket-server/api/socket-notify.js
import express from "express";

export default function createSocketNotifyRouter(io) {
  const router = express.Router();

  //  Laravel → Node real-time message receiver
  router.post("/", (req, res) => {
    const secret = req.headers["x-socket-notify-secret"];

    // 🔒 Verify secret
    if (secret !== process.env.SOCKET_NOTIFY_SECRET) {
      return res.status(403).json({ success: false, message: "Unauthorized" });
    }

    const payload = req.body;
    console.log("📩 New notify from Laravel:", payload);

    //  Emit real-time message to all agents joined in this room
    if (payload.conversation_id) {
      io.to(`conversation_${payload.conversation_id}`).emit("new_message", payload);
      console.log(`📤 Sent message to room conversation_${payload.conversation_id}`);
    }

    //  Response back to Laravel
    res.json({ success: true, message: "Notification received" });
  });

  return router;
}

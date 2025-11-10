import express from "express";
import { createServer } from "http";
import { Server } from "socket.io";
import cors from "cors";
import dotenv from "dotenv";
import { initDB } from "./lib/db.js";

import createConversationsRouter from "./routes/conversations.js";
import createMessagesRouter from "./routes/messages.js";
import createSocketNotifyRouter from "./api/socket-notify.js";

import authRoutes from "./routes/auth.js";
import websiteRoutes from "./routes/websites.js";
import prechatRoutes from "./routes/prechat.js";
import chatboxRoutes from "./routes/chatbox.js";
import conversationsRoutes from "./routes/conversations.js";
import customerRoutes from "./routes/customers.js";

dotenv.config();

<<<<<<< HEAD
/*  FIRST create app */
const app = express();

/*  THEN middleware */
=======
/* ✅ FIRST create app */
const app = express();

/* ✅ THEN middleware */
>>>>>>> 329ce0e6b3e75704cf34199b59365749b974fc93
app.use(express.json());
app.use(
  cors({
    origin: process.env.CORS_ORIGIN || "*",
    methods: ["GET", "POST", "PATCH", "DELETE"],
  })
);

<<<<<<< HEAD
/*  THEN mount routes */
=======
/* ✅ THEN mount routes */
>>>>>>> 329ce0e6b3e75704cf34199b59365749b974fc93
app.use("/api", authRoutes);
app.use("/api", websiteRoutes);
app.use("/api", prechatRoutes);
app.use("/api", customerRoutes);

// chatbot-specific routes
app.use("/api/:chatbotId", chatboxRoutes);
app.use("/api/:chatbotId", conversationsRoutes);

<<<<<<< HEAD
/*  AFTER app setup, create server + socket */
=======
/* ✅ AFTER app setup, create server + socket */
>>>>>>> 329ce0e6b3e75704cf34199b59365749b974fc93
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: process.env.CORS_ORIGIN || "*",
    methods: ["GET", "POST", "PATCH", "DELETE"],
  },
});

//  Track connected agents & customers
const connectedAgents = new Map();
const connectedCustomers = new Map();

(async () => {
  const db = await initDB();

  /* ======================================================
     Helper: send updated online customers list (single shared)
  ====================================================== */
<<<<<<< HEAD
  async function sendUpdatedOnlineCustomers(
    io,
    db,
    targetSocket = null,
    chatbot_id = null
  ) {
=======
  async function sendUpdatedOnlineCustomers(io, db, targetSocket = null, chatbot_id = null) {
>>>>>>> 329ce0e6b3e75704cf34199b59365749b974fc93
    try {
      let query =
        "SELECT chatbot_id, temp_user_id, name, email, status, updated_at FROM online_customers WHERE status='online'";
      const params = [];
      if (chatbot_id) {
        query += " AND chatbot_id = ?";
        params.push(chatbot_id);
      }
      const [rows] = await db.execute(query, params);
      const payload = { online_customers: rows || [] };

      if (targetSocket) targetSocket.emit("online_customers_list", payload);
      else io.emit("online_customers_list", payload);
    } catch (err) {
      console.error("⚠️ sendUpdatedOnlineCustomers error:", err.message);
    }
  }

  /* ---------------- ROUTES ---------------- */
  // pass the helper into the router so routes can reuse same emitter
  app.use(
<<<<<<< HEAD
    "/api/conversations",
    createConversationsRouter(
      db,
      io,
      connectedAgents,
      sendUpdatedOnlineCustomers
    )
=======
    "/api/conversations", 
    createConversationsRouter(db, io, connectedAgents, sendUpdatedOnlineCustomers)
>>>>>>> 329ce0e6b3e75704cf34199b59365749b974fc93
  );
  app.use("/api/messages", createMessagesRouter(db, io));
  app.use("/api/socket-notify", createSocketNotifyRouter(io));

  /* ---------------- SOCKET LOGIC ---------------- */
  io.on("connection", (socket) => {
    console.log("⚡ Socket connected:", socket.id);

    //  Agent online
    socket.on("agent_online", (agent_id) => {
      if (!agent_id) return;
      connectedAgents.set(String(agent_id), socket.id);
      console.log(` Agent ${agent_id} online`);
      // send the full list only to this socket to avoid spamming everyone unnecessarily
      sendUpdatedOnlineCustomers(io, db, socket);
    });

    //  Agent offline
    socket.on("agent_offline", (agent_id) => {
      if (!agent_id) return;
      connectedAgents.delete(String(agent_id));
      console.log(` Agent ${agent_id} offline`);
    });
    socket.on("join_conversation", (conversationId) => {
<<<<<<< HEAD
      socket.join(`conversation_${conversationId}`);
      console.log(` Joined room conversation_${conversationId}`);
    });

    socket.on("leave_conversation", (conversationId) => {
      socket.leave(`conversation_${conversationId}`);
      console.log(`🚪 Left room conversation_${conversationId}`);
    });
=======
    socket.join(`conversation_${conversationId}`);
    console.log(` Joined room conversation_${conversationId}`);
  });

  socket.on("leave_conversation", (conversationId) => {
    socket.leave(`conversation_${conversationId}`);
    console.log(`🚪 Left room conversation_${conversationId}`);
  });
>>>>>>> 329ce0e6b3e75704cf34199b59365749b974fc93

    // 👥 Customer joins chatbot or comes online
    const handleJoin = async (data) => {
      const { chatbot_id, temp_user_id, name, email } = data || {};
      if (!chatbot_id || !temp_user_id) return;

      socket.join(chatbot_id);
<<<<<<< HEAD
      connectedCustomers.set(String(temp_user_id), {
        socketId: socket.id,
        chatbot_id,
      });
=======
      connectedCustomers.set(String(temp_user_id), { socketId: socket.id, chatbot_id });
>>>>>>> 329ce0e6b3e75704cf34199b59365749b974fc93

      try {
        // Upsert online_customers (idempotent)
        await db.execute(
          `INSERT INTO online_customers (chatbot_id, temp_user_id, name, email, status, updated_at)
           VALUES (?, ?, ?, ?, 'online', NOW())
           ON DUPLICATE KEY UPDATE
             status='online',
             name = VALUES(name),
             email = VALUES(email),
             updated_at = NOW()`,
          [chatbot_id, temp_user_id, name || null, email || null]
        );

        // Update conversations status if conversation exists
        await db.execute(
          `UPDATE conversations
           SET customer_status='online', last_activity=NOW(), updated_at=NOW()
           WHERE chatbot_id=? AND user_one=?`,
          [chatbot_id, temp_user_id]
        );

        // Emit a concise status update
        io.emit("customer_status_update", {
          chatbot_id,
          temp_user_id,
          name: name || null,
          email: email || null,
          status: "online",
        });

        // Broadcast full refreshed list (scoped by chatbot_id inside helper)
        await sendUpdatedOnlineCustomers(io, db, null, chatbot_id);
      } catch (err) {
        console.error(" handleJoin error:", err);
      }
    };

    socket.on("join_chatbot", handleJoin);
    socket.on("customer_online", handleJoin); // backward compatibility

    // 🚪 Customer goes offline (tab closed)
    socket.on("customer_offline", async (data) => {
<<<<<<< HEAD
      await markCustomerOffline(
        data,
        db,
        io,
        connectedCustomers,
        sendUpdatedOnlineCustomers
      );
=======
      await markCustomerOffline(data, db, io, connectedCustomers, sendUpdatedOnlineCustomers);
>>>>>>> 329ce0e6b3e75704cf34199b59365749b974fc93
    });

    // 🟥 Customer manually closes chat (via close button)
    socket.on("chat_closed", async (data) => {
      const { chatbot_id, temp_user_id } = data || {};
      if (!chatbot_id || !temp_user_id) return;

      console.log(`🟥 Chat closed by customer: ${temp_user_id}`);

      try {
        await db.execute(
          "UPDATE online_customers SET status='offline', updated_at=NOW() WHERE chatbot_id=? AND temp_user_id=?",
          [chatbot_id, temp_user_id]
        );
        await db.execute(
          "UPDATE conversations SET customer_status='offline', updated_at=NOW() WHERE chatbot_id=? AND user_one=?",
          [chatbot_id, temp_user_id]
        );

        connectedCustomers.delete(String(temp_user_id));

        io.emit("customer_status_update", {
          chatbot_id,
          temp_user_id,
          status: "offline",
          message: "Chat closed by customer",
        });

        await sendUpdatedOnlineCustomers(io, db, null, chatbot_id);
      } catch (err) {
        console.error(" chat_closed error:", err.message);
      }
    });

    // 🎯 Assign customer to agent (socket-based assign)
    socket.on("assign_customer_to_agent", async (data) => {
      try {
<<<<<<< HEAD
        const {
          agent_id,
          chatbot_id,
          temp_user_id,
          customer_name,
          customer_email,
        } = data || {};
=======
        const { agent_id, chatbot_id, temp_user_id, customer_name, customer_email } = data || {};
>>>>>>> 329ce0e6b3e75704cf34199b59365749b974fc93
        if (!agent_id || !chatbot_id || !temp_user_id) return;

        console.log(` Assigned customer ${temp_user_id} to agent ${agent_id}`);

        const agentSocketId = connectedAgents.get(String(agent_id));
        if (agentSocketId) {
          io.to(agentSocketId).emit("customer_assigned", {
            chatbot_id,
            temp_user_id,
            name: customer_name,
            email: customer_email,
<<<<<<< HEAD
            message: `🎯 New customer assigned: ${
              customer_name || temp_user_id
            }`,
=======
            message: `🎯 New customer assigned: ${customer_name || temp_user_id}`,
>>>>>>> 329ce0e6b3e75704cf34199b59365749b974fc93
          });
        }

        const customerInfo = connectedCustomers.get(String(temp_user_id));
        if (customerInfo) {
          io.to(customerInfo.socketId).emit("agent_assigned", {
            agent_id,
            chatbot_id,
            message: `👋 You are now connected with our support agent.`,
          });
        }

        await db.execute(
          `UPDATE conversations 
           SET assigned_agent_id=?, updated_at=NOW() 
           WHERE chatbot_id=? AND user_one=?`,
          [agent_id, chatbot_id, temp_user_id]
        );

        // Refresh full list for that chatbot
        await sendUpdatedOnlineCustomers(io, db, null, chatbot_id);
      } catch (err) {
        console.error(" assign_customer_to_agent error:", err.message);
      }
    });

    // 💬 Send message
    socket.on("send_message", async (data) => {
      try {
        const { conversation_id, message, sender_id, sender_type } = data;
        if (!conversation_id || !message) return;

        await db.query(
          `INSERT INTO messages (conversation_id, sender_id, sender_type, message, created_at)
           VALUES (?, ?, ?, ?, NOW())`,
          [conversation_id, sender_id, sender_type, message]
        );

        const [conv] = await db.query(
          `SELECT assigned_agent_id, user_one FROM conversations WHERE id=?`,
          [conversation_id]
        );
        if (!conv.length) return;

        const { assigned_agent_id, user_one } = conv[0];
        const agentSocketId = connectedAgents.get(String(assigned_agent_id));
        const customerInfo = connectedCustomers.get(String(user_one));

        if (agentSocketId) io.to(agentSocketId).emit("new_message", data);
<<<<<<< HEAD
        if (customerInfo)
          io.to(customerInfo.socketId).emit("new_message", data);
=======
        if (customerInfo) io.to(customerInfo.socketId).emit("new_message", data);
>>>>>>> 329ce0e6b3e75704cf34199b59365749b974fc93

        await db.query(
          `UPDATE conversations SET last_message=?, updated_at=NOW() WHERE id=?`,
          [message, conversation_id]
        );
      } catch (err) {
        console.error(" send_message error:", err.message);
      }
    });

    // ⚠️ Disconnect
    socket.on("disconnect", async () => {
      console.log(`⚠️ Disconnected socket: ${socket.id}`);

      // 🔸 If an agent disconnected
      for (const [agent_id, sockId] of connectedAgents.entries()) {
        if (sockId === socket.id) {
          connectedAgents.delete(agent_id);
          console.log(`❎ Agent ${agent_id} disconnected`);
          return;
        }
      }

      // 🔸 If a customer disconnected
      for (const [temp_user_id, info] of connectedCustomers.entries()) {
        if (info.socketId === socket.id) {
          await markCustomerOffline(
            { chatbot_id: info.chatbot_id, temp_user_id },
            db,
            io,
            connectedCustomers,
            sendUpdatedOnlineCustomers
          );
          break;
        }
      }
    });
  });

  const PORT = process.env.PORT || 6001;
<<<<<<< HEAD
  httpServer.listen(PORT, () =>
    console.log(`🚀 Server running on port ${PORT}`)
  );
=======
  httpServer.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
>>>>>>> 329ce0e6b3e75704cf34199b59365749b974fc93
})();

/* ----------------------------------------------------------
   🧰 Helper Functions (server-scoped)
---------------------------------------------------------- */
<<<<<<< HEAD
async function markCustomerOffline(
  data,
  db,
  io,
  connectedCustomers,
  sendUpdatedOnlineCustomers
) {
=======
async function markCustomerOffline(data, db, io, connectedCustomers, sendUpdatedOnlineCustomers) {
>>>>>>> 329ce0e6b3e75704cf34199b59365749b974fc93
  try {
    const { chatbot_id, temp_user_id } = data || {};
    if (!chatbot_id || !temp_user_id) return;

    await db.execute(
      "UPDATE online_customers SET status='offline', updated_at=NOW() WHERE chatbot_id=? AND temp_user_id=?",
      [chatbot_id, temp_user_id]
    );
    await db.execute(
      "UPDATE conversations SET customer_status='offline', updated_at=NOW() WHERE chatbot_id=? AND user_one=?",
      [chatbot_id, temp_user_id]
    );

<<<<<<< HEAD
    io.emit("customer_status_update", {
      chatbot_id,
      temp_user_id,
      status: "offline",
    });
=======
    io.emit("customer_status_update", { chatbot_id, temp_user_id, status: "offline" });
>>>>>>> 329ce0e6b3e75704cf34199b59365749b974fc93
    connectedCustomers.delete(String(temp_user_id));
    if (typeof sendUpdatedOnlineCustomers === "function") {
      await sendUpdatedOnlineCustomers(io, db, null, chatbot_id);
    } else {
      // fallback: still emit list without filter
      const [rows] = await db.execute(
        "SELECT chatbot_id, temp_user_id, name, email, status FROM online_customers WHERE status='online'"
      );
      io.emit("online_customers_list", { online_customers: rows || [] });
    }
  } catch (err) {
    console.error(" markCustomerOffline error:", err.message);
  }
}

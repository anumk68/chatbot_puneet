import { useEffect, useState, useRef } from "react";
import echo from "../utilities/echo.js";
import ChatHeader from "./ChatHeader";
import MessageList from "./MessageList";
import MessageInput from "./MessageInput";
import Form from "./Form";
import axios from "axios";
import AutoBotReplies from "./AutoBotReplies";
import socket from "../utilities/socket"; //  Socket import fixed

const ChatDashboard = ({ onClose }) => {
  const [messages, setMessages] = useState([]);
  const [showForm, setShowForm] = useState(true);
  const [customer, setCustomer] = useState(null);
  const [chatbotId, setChatbotId] = useState(null);
  const [conversationId, setConversationId] = useState(null);
  const [triggerBot, setTriggerBot] = useState(false);
  const [loading, setLoading] = useState(true);
  const [formStatus, setFormStatus] = useState("enabled");
  const [customerStatus, setCustomerStatus] = useState("offline");
  const [lastSeen, setLastSeen] = useState(null);
  const [themeColors, setThemeColors] = useState({
    primary_color: "#ffffff",
    secondary_color: "#000000",
    theme: "light",
  });

  const bottomRef = useRef(null);

  const normalize = (url) =>
    url?.toLowerCase().replace(/\/$/, "").replace(/^https?:\/\//, "").replace(/^www\./, "");

  /* -------------------------------
     🔹 Auto-scroll on message update
  --------------------------------*/
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "auto" });
  }, [messages]);

  /* ---------------------------------------
     🔹 Restore previous chat if exists
  ---------------------------------------*/
  useEffect(() => {
    const savedCustomer = localStorage.getItem("chat_customer");
    const savedMessages = localStorage.getItem("chat_messages");
    const savedConversation = localStorage.getItem("chat_conversation_id");

    // 🆕 Step 1: Check if this is an assigned chat (from agent dashboard)
    const assignedChat = localStorage.getItem("assigned_chat");
    if (assignedChat) {
      try {
        const parsed = JSON.parse(assignedChat);
        console.log("📨 Loading assigned chat for agent:", parsed);

        if (parsed?.conversation) setConversationId(parsed.conversation.id);
        if (parsed?.chat_history?.length) setMessages(parsed.chat_history);
        setShowForm(false);
        setCustomer({
          temp_user_id: parsed.temp_user_id,
          chatbot_id: parsed.conversation.chatbot_id,
        });
        // no return → continue normal restore in case both exist
      } catch (e) {
        console.error(" Error restoring assigned chat:", e);
      }
    }

    if (savedCustomer) {
      const parsed = JSON.parse(savedCustomer);
      setCustomer(parsed);
      setShowForm(false);
      console.log("💾 Restored previous chat session");

      if (parsed?.temp_user_id && chatbotId) {
        socket.emit("customer_online", {
          chatbot_id: chatbotId,
          temp_user_id: parsed.temp_user_id,
          name: parsed.name || "Guest",
          email: parsed.email || "guest@example.com",
        });
      }
    }
    if (savedMessages) setMessages(JSON.parse(savedMessages));
    if (savedConversation) setConversationId(savedConversation);
  }, [chatbotId]);

  /* ---------------------------------------
     🔹 Fetch Chatbot ID
  ---------------------------------------*/
  useEffect(() => {
    const fetchChatbotId = async () => {
      try {
        const res = await axios.get(`https://digirush.chat/api/get-websites`);
        if (res.data.success) {
          const current = normalize(window.location.origin);
          const match = res.data.data.find(
            (bot) => normalize(bot.website_url) === current && bot.status === "active"
          );
          if (match) {
            setChatbotId(match.chatbot_id);
            localStorage.setItem("chatbot_id", match.chatbot_id);
            console.log(" Chatbot found:", match.chatbot_id);
          }
        }
      } catch (err) {
        console.error(" Failed to fetch chatbot:", err);
      }
    };
    fetchChatbotId();
  }, []);

  /* ---------------------------------------
     🔹 Fetch Theme Colors
  ---------------------------------------*/
  useEffect(() => {
    const fetchThemeColors = async () => {
      if (!chatbotId) return;
      try {
        const res = await axios.get(`https://digirush.chat/api/${chatbotId}/chatbox/color`);
        if (res.data.success && Array.isArray(res.data.data)) {
          const match = res.data.data.find((item) => item.chatbot_id === chatbotId);
          if (match) {
            const { primary_color, secondary_color, theme } = match;
            const mode = theme || (primary_color === "#000000" ? "dark" : "light");
            const themeObj = {
              primary_color: primary_color || "#ffffff",
              secondary_color: secondary_color || "#000000",
              theme: mode,
            };
            setThemeColors(themeObj);
            localStorage.setItem("chat_theme_colors", JSON.stringify(themeObj));
          }
        } else {
          const stored = localStorage.getItem("chat_theme_colors");
          if (stored) setThemeColors(JSON.parse(stored));
        }
      } catch (err) {
        console.error(" Error fetching theme colors:", err);
      }
    };
    fetchThemeColors();
  }, [chatbotId]);

  /* ---------------------------------------
     🔹 Check Form Status
  ---------------------------------------*/
  useEffect(() => {
    const checkFormStatus = async () => {
      if (!chatbotId || customer) {
        setLoading(false);
        return;
      }

      try {
        const res = await axios.get("https://digirush.chat/api/form-status", {
          params: { chatbot_id: chatbotId },
        });

        let status = "enabled";
        if (res.data?.data && Array.isArray(res.data.data)) {
          const found = res.data.data.find((item) => item.chatbot_id === chatbotId);
          if (found) status = found.status;
        } else if (res.data?.status) status = res.data.status;

        setFormStatus(status);

        if (status === "disabled") {
          const tempUser = { chatbot_id: chatbotId, temp_user_id: "temp_" + Date.now() };
          localStorage.setItem("chat_customer", JSON.stringify(tempUser));
          setCustomer(tempUser);
          setShowForm(false);
        }
      } catch (err) {
        console.error(" Error fetching form status:", err);
      } finally {
        setLoading(false);
      }
    };
    checkFormStatus();
  }, [chatbotId, customer]);

  /* ---------------------------------------
     🔹 Listen for incoming messages
  ---------------------------------------*/
  useEffect(() => {
    echo.channel("chat").listen(".message.sent", (e) => {
      console.log("📩 Received message:", e.message);
      setMessages((prev) => {
        const updated = [...prev, e.message];
        localStorage.setItem("chat_messages", JSON.stringify(updated));
        return updated;
      });
    });

    return () => echo.leave("chat");
  }, []);

  /* ---------------------------------------
     🔹 Send message
  ---------------------------------------*/
  const handleSendMessage = async (textOrObj) => {
    const text = typeof textOrObj === "string" ? textOrObj : textOrObj.message;
    if (!chatbotId || !customer) return console.error("Missing chatbot or customer info");

    const newMessage = {
      message: text,
      sender: "user",
      created_at: new Date().toISOString(),
      conversationId: conversationId || null,
    };

    setMessages((prev) => {
      const updated = [...prev, newMessage];
      localStorage.setItem("chat_messages", JSON.stringify(updated));
      return updated;
    });

    try {
      const payload = {
        chatbot_id: chatbotId,
        message: text,
        temp_user_id: customer?.temp_user_id || "temp_" + Date.now(),
      };
      if (conversationId) payload.conversation_id = conversationId;

      const res = await fetch(`https://digirush.chat/api/${chatbotId}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      console.log("📨 Message response:", data);

      if (data?.conversation?.id) {
        setConversationId(data.conversation.id);
        localStorage.setItem("chat_conversation_id", data.conversation.id);
      }

      if (!conversationId && !localStorage.getItem("chat_conversation_id")) {
        setTriggerBot(true);
      }
    } catch (error) {
      console.error(" Message send error:", error);
    }
  };

  /* ---------------------------------------
     🔹 Form Submit = Join Chat
  ---------------------------------------*/
  const handleFormSubmit = (data) => {
    const updatedCustomer = {
      ...data,
      temp_user_id: data?.temp_user_id || "temp_" + Date.now(),
    };
    setCustomer(updatedCustomer);
    setShowForm(false);
    localStorage.setItem("chat_customer", JSON.stringify(updatedCustomer));

    socket.emit("join_chatbot", {
      chatbot_id: chatbotId,
      temp_user_id: updatedCustomer.temp_user_id,
      name: updatedCustomer.name,
      email: updatedCustomer.email,
    });

    setMessages([
      {
        message: "Welcome! How can I help you today?",
        sender: "bot",
        created_at: new Date().toISOString(),
      },
    ]);
  };

  /* ---------------------------------------
     🔹 Chat Close (manual)
  ---------------------------------------*/
  const handleCloseChat = () => {
    if (customer?.temp_user_id && chatbotId) {
      socket.emit("chat_closed", {
        chatbot_id: chatbotId,
        temp_user_id: customer.temp_user_id,
      });

      localStorage.removeItem("chat_customer");
      localStorage.removeItem("chat_messages");
      localStorage.removeItem("chat_conversation_id");

      // 🆕 Clear assigned chat cache (important)
      localStorage.removeItem("assigned_chat");

      setCustomerStatus("offline");
      setCustomer(null);
      setShowForm(true);
    }

    onClose?.();
  };

  /* ---------------------------------------
     🔹 Check online/offline status periodically
  ---------------------------------------*/
  const fetchCustomerStatus = async () => {
    if (!chatbotId || !conversationId) return;
    try {
      const res = await axios.get(
        `https://digirush.chat/api/${chatbotId}/chat/conversation/${conversationId}/status`
      );
      if (res.data.success) {
        setCustomerStatus(res.data.status);
        setLastSeen(res.data.last_activity);
      }
    } catch (err) {
      console.error(" Error fetching customer status:", err);
    }
  };

  useEffect(() => {
    if (!chatbotId || !conversationId) return;
    fetchCustomerStatus();
    const interval = setInterval(fetchCustomerStatus, 10000);
    return () => clearInterval(interval);
  }, [chatbotId, conversationId]);

  /* ---------------------------------------
     🔹 Reset Chat
  ---------------------------------------*/
  const handleBackToForm = () => {
    setShowForm(true);
    setMessages([]);
    setCustomer(null);
    setConversationId(null);
    setTriggerBot(false);
    localStorage.removeItem("chat_customer");
    localStorage.removeItem("chat_messages");
    localStorage.removeItem("chat_conversation_id");

    // 🆕 Clear assigned chat on back
    localStorage.removeItem("assigned_chat");
  };

  if (loading)
    return (
      <div className="h-full flex items-center justify-center text-gray-600">
        Loading chat...
      </div>
    );

  const isDark = themeColors.theme === "dark";

  return (
    <div
      className="h-full rounded-[20px] shadow-2xl overflow-hidden flex flex-col"
      style={{
        backgroundColor: isDark
          ? themeColors.primary_color || "#000000"
          : themeColors.primary_color || "#ffffff",
        color: isDark
          ? themeColors.secondary_color || "#ffffff"
          : themeColors.secondary_color || "#000000",
        transition: "all 0.3s ease",
      }}
    >
      <ChatHeader
        onClose={handleCloseChat}
        onBack={showForm ? null : handleBackToForm}
        theme={isDark ? "dark" : "light"}
        customerStatus={customerStatus}
        lastSeen={lastSeen}
      />

      <div className="flex-1 overflow-y-auto">
        {showForm ? (
          <Form
            onSubmit={handleFormSubmit}
            chatbotId={chatbotId}
            theme={isDark ? "dark" : "light"}
          />
        ) : (
          <>
            <MessageList messages={messages} theme={isDark ? "dark" : "light"} />
            <div ref={bottomRef} />
          </>
        )}
      </div>

      {!showForm && (
        <MessageInput onSend={handleSendMessage} theme={isDark ? "dark" : "light"} />
      )}

      {!conversationId && (
        <AutoBotReplies
          trigger={triggerBot}
          onSendBotMessage={(msg) =>
            setMessages((prev) => {
              const updated = [...prev, msg];
              localStorage.setItem("chat_messages", JSON.stringify(updated));
              return updated;
            })
          }
        />
      )}
    </div>
  );
};

export default ChatDashboard;

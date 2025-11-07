import React, { useState, useEffect } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { io } from "socket.io-client";

const SOCKET_URL = "http://localhost:6001"; 
const NODE_API_BASE = "http://localhost:6001/api/conversations"; 

const Form = ({ onSubmit = () => {} }) => {
  const [formFields, setFormFields] = useState([]);
  const [infoText, setInfoText] = useState("");
  const [buttonText, setButtonText] = useState("Start Chat");
  const [formValues, setFormValues] = useState({});
  const [saving, setSaving] = useState(false);
  const [chatbotId, setChatbotId] = useState(null);
  const [userId, setUserId] = useState(null);
  const [loadingStatus, setLoadingStatus] = useState(true);
  const [theme, setTheme] = useState("light");
  const [colors, setColors] = useState({
    primary_color: "#0088cc",
    secondary_color: "#ffffff",
  });

  const websiteURL = window.location.origin;
  const normalizeURL = (url) =>
    url?.toLowerCase().replace(/\/$/, "").replace(/^https?:\/\//, "").replace(/^www\./, "");

  // Initialize socket (do not auto connect)
  const [socket] = useState(() =>
    io(SOCKET_URL, {
      transports: ["websocket"],
      autoConnect: false,
    })
  );

  // Auto reconnect if existing chat
  useEffect(() => {
    const existingChat = localStorage.getItem("chat_customer");
    if (!existingChat) return;

    const chatData = JSON.parse(existingChat);

    // Connect socket and let server know
    socket.connect();

    socket.on("connect", async () => {
      console.log(" Socket connected:", socket.id);
      socket.emit("join_chatbot", { chatbot_id: chatData.chatbot_id });

      // Also call backend REST to mark online (safe double sync)
      try {
        await axios.get(`${NODE_API_BASE}/${chatData.chatbot_id}/chat-joined`, {
          params: {
            temp_user_id: chatData.temp_user_id,
            name: chatData.name,
            email: chatData.email,
          },
        });
        console.log(" Customer re-marked online (API)");
      } catch (err) {
        console.error("Error marking online via API:", err);
      }
    });

    // Mark offline when closing tab/window
    const handleUnload = async () => {
      try {
        await axios.post(`${NODE_API_BASE}/chat-closed`, {
          chatbot_id: chatData.chatbot_id,
          temp_user_id: chatData.temp_user_id,
        });
        socket.emit("customer_offline", {
          chatbot_id: chatData.chatbot_id,
          temp_user_id: chatData.temp_user_id,
        });
      } catch (err) {
        console.error("Error marking offline on unload:", err);
      } finally {
        socket.disconnect();
      }
    };
    window.addEventListener("beforeunload", handleUnload);

    onSubmit?.(chatData);

    return () => {
      socket.off("connect");
      window.removeEventListener("beforeunload", handleUnload);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Fetch chatbot ID
  useEffect(() => {
    const fetchChatbotId = async () => {
      try {
        const res = await axios.get(`https://digirush.chat/api/get-websites`);
        if (res.data.success && Array.isArray(res.data.data)) {
          const currentHost = normalizeURL(window.location.origin);
          const matchedBot = res.data.data.find(
            (bot) => normalizeURL(bot.website_url) === currentHost
          );

          if (matchedBot && matchedBot.status === "active") {
            setChatbotId(matchedBot.chatbot_id);
            setUserId(matchedBot.user_id);
            localStorage.setItem("chatbot_id", matchedBot.chatbot_id);
          } else toast.error("No active chatbot found for this site.");
        }
      } catch (err) {
        console.error(err);
        toast.error("Failed to fetch chatbot ID.");
      }
    };
    fetchChatbotId();
  }, []);

  // Load theme colors
  useEffect(() => {
    const loadTheme = async () => {
      if (!chatbotId) return;
      try {
        const res = await axios.get(`https://digirush.chat/api/${chatbotId}/chatbox/color`);
        if (res.data.success && res.data.data?.length) {
          const colorData = res.data.data.find((d) => d.chatbot_id === chatbotId);
          if (colorData) {
            setColors({
              primary_color: colorData.primary_color,
              secondary_color: colorData.secondary_color,
            });
            setTheme(colorData.theme || "light");
          }
        }
      } catch (err) {
        console.error(" Failed to load theme colors:", err);
      }
    };
    loadTheme();
  }, [chatbotId]);

  // Fetch prechat fields
  useEffect(() => {
    const fetchFormFields = async () => {
      if (!chatbotId) return;
      try {
        const res = await axios.get(`https://digirush.chat/api/${chatbotId}/prechat`);
        if (res.data.success && res.data.data) {
          const { info, button_text, fields } = res.data.data;
          setInfoText(info || "");
          setButtonText(button_text || "Start Chat");

          const baseFields = [
            { id: "name", label: "Name", type: "text", required: true },
            { id: "email", label: "Email", type: "email", required: true },
          ];

          const customFields = fields?.filter((f) => f.id !== "name" && f.id !== "email") || [];
          setFormFields([...baseFields, ...customFields]);
        } else {
          setFormFields([
            { id: "name", label: "Name", type: "text", required: true },
            { id: "email", label: "Email", type: "email", required: true },
          ]);
        }
      } catch (err) {
        console.error(err);
        toast.error("Failed to load prechat fields.");
      } finally {
        setLoadingStatus(false);
      }
    };

    fetchFormFields();
  }, [chatbotId]);

  const handleChange = (id, value) => {
    setFormValues((prev) => ({ ...prev, [id]: value }));
  };

  // Start chat
  const handleStartChat = async (e) => {
    e.preventDefault();
    if (!chatbotId) return toast.error("Chatbot ID missing.");

    const missing = formFields.some((f) => f.required && !formValues[f.id]);
    if (missing) return toast.warn("Please fill all required fields.");

    try {
      setSaving(true);
      const temp_user_id = "temp_" + Date.now();

      const payload = {
        chatbot_id: chatbotId,
        user_id: userId,
        temp_user_id,
        name: formValues.name,
        email: formValues.email,
        website_url: websiteURL,
        responses: formFields.map((f) => ({
          label: f.label,
          value: formValues[f.id] || "",
          type: f.type,
        })),
      };

      // Call remote Digirush API to create prechat record (your system)
      const res = await axios.post(`https://digirush.chat/api/${chatbotId}/prechat`, payload);

      if (res.data?.success) {
        localStorage.setItem("chat_customer", JSON.stringify(payload));
        toast.success("Chat started successfully!");
        onSubmit?.(payload);

        // 1) Mark online via local Node REST so dashboard sees it immediately
        try {
          await axios.get(`${NODE_API_BASE}/${chatbotId}/chat-joined`, {
            params: {
              temp_user_id,
              name: formValues.name,
              email: formValues.email,
            },
          });
        } catch (err) {
          console.error("Error calling local chat-joined:", err);
        }

        // 2) Connect socket and emit join/online
        socket.connect();
        socket.on("connect", () => {
          socket.emit("join_chatbot", { chatbot_id: chatbotId });
          setTimeout(() => {
            socket.emit("customer_online", {
              chatbot_id: chatbotId,
              temp_user_id,
              name: formValues.name,
              email: formValues.email,
            });
            console.log(" Customer marked online via socket");
          }, 300);
        });

        // 3) Add beforeunload to mark offline
        const handleUnload = async () => {
          try {
            await axios.post(`${NODE_API_BASE}/chat-closed`, { chatbot_id: chatbotId, temp_user_id });
            socket.emit("customer_offline", { chatbot_id: chatbotId, temp_user_id });
          } catch (err) {
            console.error("Error marking offline on unload:", err);
          } finally {
            socket.disconnect();
          }
        };
        window.addEventListener("beforeunload", handleUnload);
      } else {
        toast.error(res.data?.message || "Error starting chat.");
      }
    } catch (err) {
      console.error(err);
      toast.error("Error starting chat session.");
    } finally {
      setSaving(false);
    }
  };

  if (loadingStatus)
    return (
      <div className="flex justify-center items-center h-full text-gray-600">
        Loading chat form...
      </div>
    );

  const bg = theme === "dark" ? "bg-gray-900" : "bg-white";
  const text = theme === "dark" ? "text-white" : "text-gray-900";
  const inputBg = theme === "dark" ? "bg-gray-800 text-white" : "bg-gray-50 text-gray-900";
  const borderColor = theme === "dark" ? "border-gray-700" : "border-gray-300";

  return (
    <div className={`flex items-center justify-center w-full h-full ${bg} ${text}`}>
      <div className={`w-4/5 max-w-sm ${bg} p-6 rounded-lg shadow-md border ${borderColor}`}>
        <form onSubmit={handleStartChat}>
          {infoText && <p className="text-sm mb-4" dangerouslySetInnerHTML={{ __html: infoText }} />}

          {formFields.map((field) => (
            <div key={field.id} className="mb-4">
              <label className="block mb-1 text-sm font-medium">
                {field.label} {field.required && "*"}
              </label>
              <input
                type={field.type}
                required={field.required}
                placeholder={`Enter ${field.label}`}
                value={formValues[field.id] || ""}
                onChange={(e) => handleChange(field.id, e.target.value)}
                className={`${inputBg} border ${borderColor} rounded-md w-full p-2.5`}
              />
            </div>
          ))}

          <button
            type="submit"
            disabled={saving}
            className="w-full font-medium rounded-md px-5 py-2.5 transition"
            style={{
              backgroundColor: saving ? "#ccc" : colors.primary_color,
              color: colors.secondary_color,
            }}
          >
            {saving ? "Saving..." : buttonText}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Form;

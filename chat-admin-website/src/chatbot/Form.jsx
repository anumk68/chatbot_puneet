import React, { useState, useEffect } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { io } from "socket.io-client";

const SOCKET_URL = "http://localhost:6001";
const NODE_API_BASE = "http://localhost:6001/api/conversations";

const Form = ({ chatbotId, userId, onSubmit = () => {} }) => {
  const [formFields, setFormFields] = useState([]);
  const [formValues, setFormValues] = useState({});
  const [infoText, setInfoText] = useState("");
  const [buttonText, setButtonText] = useState("Start Chat");
  const [formEnabled, setFormEnabled] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loadingStatus, setLoadingStatus] = useState(true);
  const [theme, setTheme] = useState("light");
  const [colors, setColors] = useState({
    primary_color: "#0088cc",
    secondary_color: "#ffffff",
  });

  const websiteURL = window.location.origin;

  // Initialize socket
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

    socket.connect();

    socket.on("connect", async () => {
      socket.emit("join_chatbot", { chatbot_id: chatData.chatbot_id });
      try {
        await axios.get(`${NODE_API_BASE}/${chatData.chatbot_id}/chat-joined`, {
          params: {
            temp_user_id: chatData.temp_user_id,
            name: chatData.name,
            email: chatData.email,
          },
        });
      } catch (err) {
        console.error("Error marking online via API:", err);
      }
    });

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
        console.error(err);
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
  }, [socket, onSubmit]);

  // Load theme colors
  useEffect(() => {
    const loadTheme = async () => {
      if (!chatbotId) return;
      try {
        const res = await axios.get(
          `http://localhost:6001/api/${chatbotId}/chatbox/color`
        );
        if (res.data.success && res.data.data?.length) {
          const colorData = res.data.data.find(
            (d) => d.chatbot_id === chatbotId
          );
          if (colorData) {
            setColors({
              primary_color: colorData.primary_color,
              secondary_color: colorData.secondary_color,
            });
            setTheme(colorData.theme || "light");
          }
        }
      } catch (err) {
        console.error("Failed to load theme colors:", err);
      }
    };
    loadTheme();
  }, [chatbotId]);

  // Fetch prechat status & fields
  useEffect(() => {
    const fetchPrechat = async () => {
      if (!chatbotId) return;
      try {
        const res = await axios.get(
          `http://localhost:6001/api/prechat/${chatbotId}/status`
        );
        if (res.data.success && res.data.data) {
          const data = res.data.data;
          setFormEnabled(data.enabled);
          setInfoText(data.info || "");
          setButtonText(data.button_text || "Start Chat");

          if (data.enabled) {
            // fetch fields only if form is enabled
            const fieldsRes = await axios.get(
              `http://localhost:6001/api/prechat/${chatbotId}/form-fields`
            );
            if (fieldsRes.data.success && fieldsRes.data.data) {
              setFormFields(fieldsRes.data.data);
            } else {
              setFormFields([]);
            }
          } else {
            // form disabled → start chat automatically
            startChatDirectly();
          }
        }
      } catch (err) {
        console.error(err);
        toast.error("Failed to fetch prechat status.");
      } finally {
        setLoadingStatus(false);
      }
    };

    fetchPrechat();
  }, [chatbotId]);

  const handleChange = (id, value) => {
    setFormValues((prev) => ({ ...prev, [id]: value }));
  };

  // Start chat directly if form is disabled
  const startChatDirectly = async () => {
    if (!chatbotId) return;
    const temp_user_id = "temp_" + Date.now();
    const payload = {
      chatbot_id: chatbotId,
      user_id: userId,
      temp_user_id,
      website_url: websiteURL,
      responses: [],
    };
    localStorage.setItem("chat_customer", JSON.stringify(payload));
    onSubmit?.(payload);

    socket.connect();
    socket.emit("join_chatbot", { chatbot_id: chatbotId });
    socket.emit("customer_online", { chatbot_id: chatbotId, temp_user_id });
  };

  // Start chat from form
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
        website_url: websiteURL,
        responses: formFields.map((f) => ({
          label: f.label,
          value: formValues[f.id] || "",
          type: f.type,
        })),
      };

      const res = await axios.post(
        `http://localhost:6001/api/${chatbotId}/prechat`,
        payload
      );

      if (res.data?.success) {
        localStorage.setItem("chat_customer", JSON.stringify(payload));
        toast.success("Chat started successfully!");
        onSubmit?.(payload);

        try {
          await axios.get(`${NODE_API_BASE}/${chatbotId}/chat-joined`, {
            params: {
              temp_user_id,
              name: formValues.name,
              email: formValues.email,
            },
          });
        } catch (err) {
          console.error("Error marking online:", err);
        }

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
          }, 300);
        });

        const handleUnload = async () => {
          try {
            await axios.post(`${NODE_API_BASE}/chat-closed`, {
              chatbot_id: chatbotId,
              temp_user_id,
            });
            socket.emit("customer_offline", {
              chatbot_id: chatbotId,
              temp_user_id,
            });
          } catch (err) {
            console.error(err);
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

  if (loadingStatus) {
    return (
      <div className="flex justify-center items-center h-full text-gray-600">
        Loading chat form...
      </div>
    );
  }

  if (!formEnabled) return null; // already started chat if disabled

  const bg = theme === "dark" ? "bg-gray-900" : "bg-white";
  const text = theme === "dark" ? "text-white" : "text-gray-900";
  const inputBg =
    theme === "dark" ? "bg-gray-800 text-white" : "bg-gray-50 text-gray-900";
  const borderColor = theme === "dark" ? "border-gray-700" : "border-gray-300";

  return (
    <div
      className={`flex items-center justify-center w-full h-full ${bg} ${text}`}
    >
      <div
        className={`w-4/5 max-w-sm ${bg} p-6 rounded-lg shadow-md border ${borderColor}`}
      >
        <form onSubmit={handleStartChat}>
          {infoText && (
            <p
              className="text-sm mb-4"
              dangerouslySetInnerHTML={{ __html: infoText }}
            />
          )}
          {formFields.map((field) => (
            <div key={field.id} className="mb-4">
              <label className="block mb-1 text-sm font-medium">
                {field.label} {field.required && "*"}
              </label>
              {field.type === "dropdown" ? (
                <select
                  required={field.required}
                  value={formValues[field.id] || ""}
                  onChange={(e) => handleChange(field.id, e.target.value)}
                  className={`${inputBg} border ${borderColor} rounded-md w-full p-2.5`}
                >
                  <option value="">Select {field.label}</option>
                  {field.options?.map((opt, idx) => (
                    <option key={idx} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  type={field.type}
                  required={field.required}
                  placeholder={`Enter ${field.label}`}
                  value={formValues[field.id] || ""}
                  onChange={(e) => handleChange(field.id, e.target.value)}
                  className={`${inputBg} border ${borderColor} rounded-md w-full p-2.5`}
                />
              )}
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

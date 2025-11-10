import React, { useState, useEffect } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { io } from "socket.io-client";

const SOCKET_URL = "http://localhost:6001";

const Form = ({ chatbotId, userId, onChatStart = () => {} }) => {
  const [formFields, setFormFields] = useState([]);
  const [formValues, setFormValues] = useState({});
  const [infoText, setInfoText] = useState("");
  const [buttonText, setButtonText] = useState("Start Chat");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const websiteURL = window.location.origin;

  // socket instance
  const [socket] = useState(() =>
    io(SOCKET_URL, { transports: ["websocket"], autoConnect: false })
  );

  // Load prechat form
  useEffect(() => {
    if (!chatbotId) return;

    const fetchForm = async () => {
      try {
        const res = await axios.get(
          `http://localhost:6001/api/prechat/form/${chatbotId}`
        );

        if (res.data.success && res.data.form) {
          const form = res.data.form;

          setInfoText(form.info || "");
          setButtonText(form.button_text || "Start Chat");
          setFormFields(form.fields || []);

          // Auto start if prechat is disabled
          if (form.status !== "enabled") {
            autoStartChat();
            return;
          }
        } else {
          autoStartChat();
        }
      } catch (err) {
        console.error(err);
        toast.error("Failed to load prechat form.");
        autoStartChat();
      } finally {
        setLoading(false);
      }
    };

    fetchForm();
  }, [chatbotId]);

  // Handle input change
  const handleChange = (id, value) => {
    setFormValues((prev) => ({ ...prev, [id]: value }));
  };

  // Auto start chat if form disabled
  const autoStartChat = () => {
    const temp_user_id = "temp_" + Date.now();

    const payload = {
      chatbot_id: chatbotId,
      user_id: userId || null,
      temp_user_id,
      website_url: websiteURL,
      responses: [],
    };

    localStorage.setItem("chat_customer", JSON.stringify(payload));
    onChatStart(payload);

    socket.connect();
    socket.emit("join_chatbot", { chatbot_id: chatbotId });
    socket.emit("customer_online", { chatbot_id: chatbotId, temp_user_id });
  };

  // Handle form submission
  const handleStartChat = async (e) => {
    e.preventDefault();
    if (!chatbotId) return toast.error("Chatbot ID is missing.");

    // Validate required fields
    const missing = formFields.some(
      (f) => f.required && !formValues[f.id]
    );
    if (missing) return toast.warn("Please fill all required fields.");

    try {
      setSaving(true);

      const temp_user_id = "temp_" + Date.now();

      const payload = {
        chatbot_id: chatbotId,
        user_id: userId || null,
        temp_user_id,
        website_url: websiteURL,
        responses: formFields.map((f) => ({
          label: f.label,
          value: formValues[f.id] || "",
          type: f.type,
        })),
      };

      // ✅ FIXED API URL
      const res = await axios.post(
        `http://localhost:6001/${chatbotId}/customer-data`,
        payload
      );

      if (res.data?.success) {
        localStorage.setItem("chat_customer", JSON.stringify(payload));
        toast.success("Chat started successfully!");

        onChatStart(payload);

        socket.connect();
        socket.on("connect", () => {
          socket.emit("join_chatbot", { chatbot_id: chatbotId });

          setTimeout(() => {
            socket.emit("customer_online", {
              chatbot_id: chatbotId,
              temp_user_id,
            });
          }, 300);
        });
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

  if (loading) return <div className="p-4 text-center">Loading form…</div>;

  return (
    <div className="flex justify-center items-center">
      <form
        onSubmit={handleStartChat}
        className="w-full max-w-md rounded-3xl flex flex-col gap-6 p-8 animate-fadeIn"
      >
        {infoText && (
          <p className="text-center text-gray-600 text-sm font-medium leading-relaxed">
            {infoText}
          </p>
        )}

        {formFields.map((f) => (
          <div key={f.id} className="flex flex-col gap-1">
            <label className="font-semibold text-gray-800 flex justify-between">
              {f.label}
              {f.required && <span className="text-red-500">*</span>}
            </label>

            <input
              type={f.type || "text"}
              required={f.required}
              placeholder={`Enter ${f.label}`}
              value={formValues[f.id] || ""}
              onChange={(e) => handleChange(f.id, e.target.value)}
              className="w-full px-5 py-3 rounded-3xl border border-gray-300 bg-gray-50 focus:ring-2 focus:ring-blue-400"
            />
          </div>
        ))}

        <button
          type="submit"
          disabled={saving}
          className={`py-3 rounded-3xl text-white font-bold text-lg transition ${
            saving
              ? "bg-blue-400 cursor-not-allowed"
              : "bg-blue-600 hover:bg-blue-700"
          }`}
        >
          {saving ? "Saving..." : buttonText}
        </button>
      </form>
    </div>
  );
};

export default Form;

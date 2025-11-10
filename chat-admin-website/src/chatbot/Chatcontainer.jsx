// ChatContainer.jsx
import { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import ChatIcon from "./ChatIcon";
import ChatDashboard from "./ChatDashboard";
import Form from "./Form";
import axios from "axios";

export function ChatContainer() {
  const [isOpen, setIsOpen] = useState(false);
  const [customerData, setCustomerData] = useState(null);
  const [formEnabled, setFormEnabled] = useState(null);
  const [formData, setFormData] = useState(null);

  const admin = useSelector((state) => state.auth.user);
  const chatbotId = admin?.chatbot_id;

  useEffect(() => {
    const savedChat = JSON.parse(localStorage.getItem("chat_customer"));
    if (savedChat) setCustomerData(savedChat);
  }, []);

  useEffect(() => {
    if (!chatbotId) return;
    const fetchFormStatus = async () => {
      try {
        const res = await axios.get(`http://localhost:6001/api/prechat/form/${chatbotId}`);
        if (res.data.success && res.data.form) {
          const enabled = res.data.form.status === "enabled";
          setFormEnabled(enabled);
          setFormData(res.data.form);
        } else {
          setFormEnabled(false);
        }
      } catch (err) {
        console.error("Failed to fetch pre-chat form status:", err);
        setFormEnabled(false);
      }
    };
    fetchFormStatus();
  }, [chatbotId]);

  const handleChatStart = (data) => {
    setCustomerData(data);
    localStorage.setItem("chat_customer", JSON.stringify(data));
  };

  if (!chatbotId || formEnabled === null) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50 rounded-4xl shadow-lg bg-[rgb(246,246,247)]">
      {!isOpen && <ChatIcon onClick={() => setIsOpen(true)} />}

      {isOpen && (
        <div className="w-[360px] h-[500px] bg-white rounded-2xl overflow-hidden shadow-xl border border-gray-200">
          {!customerData && formEnabled ? (
            <Form preloadedForm={formData} onChatStart={handleChatStart} chatbotId={chatbotId} />
          ) : (
            <ChatDashboard
              onClose={() => setIsOpen(false)}
              customer={customerData}
              chatbotId={chatbotId}
            />
          )}
        </div>
      )}
    </div>
  );
}

export default ChatContainer;

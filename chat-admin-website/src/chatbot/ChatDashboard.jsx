import { useEffect, useState, useRef } from "react";
import ChatHeader from "./ChatHeader";
import MessageList from "./MessageList";
import MessageInput from "./MessageInput";
import Form from "./Form";
import AutoBotReplies from "./AutoBotReplies";
import { useSelector } from "react-redux";
import axios from "axios";

const ChatDashboard = ({ onClose, customer: initialCustomer, chatbotId: propChatbotId }) => {
  const admin = useSelector((state) => state.auth.user);
  const chatbotId = propChatbotId || admin?.chatbot_id;

  const [messages, setMessages] = useState([]);
  const [showForm, setShowForm] = useState(true);
  const [customer, setCustomer] = useState(initialCustomer || null);
  const [conversationId, setConversationId] = useState(null);
  const [triggerBot, setTriggerBot] = useState(false);
  const [loading, setLoading] = useState(true);
  const [formStatus, setFormStatus] = useState("enabled");
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "auto" });
  }, [messages]);

  useEffect(() => {
    const savedCustomer = localStorage.getItem("chat_customer");
    const savedMessages = localStorage.getItem("chat_messages");
    const savedConversation = localStorage.getItem("chat_conversation_id");

    if (savedCustomer) {
      const parsed = JSON.parse(savedCustomer);
      setCustomer(parsed);
      setShowForm(!savedConversation);
    }

    if (savedMessages) setMessages(JSON.parse(savedMessages));
    if (savedConversation) setConversationId(savedConversation);
  }, []);

  useEffect(() => {
    const fetchFormStatus = async () => {
      if (!chatbotId || customer) {
        setLoading(false);
        return;
      }

      try {
        const res = await axios.get(`http://localhost:6001/api/prechat/form/${chatbotId}`);

        if (res.data.success && res.data.form) {
          const form = res.data.form;
          setFormStatus(form.status);

          if (form.status === "enabled") {
            setShowForm(true);
          } else {
            const tempUser = { chatbot_id: chatbotId, temp_user_id: "temp_" + Date.now() };
            localStorage.setItem("chat_customer", JSON.stringify(tempUser));
            setCustomer(tempUser);
            setShowForm(false);
          }
        } else {
          const tempUser = { chatbot_id: chatbotId, temp_user_id: "temp_" + Date.now() };
          localStorage.setItem("chat_customer", JSON.stringify(tempUser));
          setCustomer(tempUser);
          setShowForm(false);
        }
      } catch (err) {
        console.error("Error fetching pre-chat form:", err);
        setShowForm(true);
      } finally {
        setLoading(false);
      }
    };

    fetchFormStatus();
  }, [chatbotId, customer]);

  const handleSendMessage = async (textOrObj) => {
    const text = typeof textOrObj === "string" ? textOrObj : textOrObj.message;

    if (!chatbotId || !customer) return;

    const newMessage = {
      message: text,
      sender: "user",
      created_at: new Date().toISOString(),
      conversationId: conversationId || null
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
        temp_user_id: customer.temp_user_id
      };

      if (conversationId) payload.conversation_id = conversationId;

      const res = await fetch("http://localhost:6001/customer-message/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      const data = await res.json();

      if (data?.conversation?.id) {
        setConversationId(data.conversation.id);
        localStorage.setItem("chat_conversation_id", data.conversation.id);
      }

      if (!conversationId) setTriggerBot(true);
    } catch (err) {
      console.error("Message send error:", err);
    }
  };

  const handleFormSubmit = (data) => {
    const updatedCustomer = {
      ...data,
      temp_user_id: data?.temp_user_id || "temp_" + Date.now()
    };

    setCustomer(updatedCustomer);
    setShowForm(false);

    localStorage.setItem("chat_customer", JSON.stringify(updatedCustomer));

    setMessages([
      {
        message: "Welcome! How can I help you today?",
        sender: "bot",
        created_at: new Date().toISOString()
      }
    ]);
  };

  const handleBack = () => {
    localStorage.removeItem("chat_customer");
    localStorage.removeItem("chat_messages");
    localStorage.removeItem("chat_conversation_id");

    setCustomer(null);
    setMessages([]);
    setConversationId(null);
    setTriggerBot(false);

    setShowForm(true);
  };

  const handleCloseChat = () => {
    handleBack();
    onClose?.();
  };

  if (loading)
    return (
      <div className="h-full flex items-center justify-center text-gray-600">
        Loading chat...
      </div>
    );

  return (
    <div className="h-full rounded-[20px] shadow-2xl overflow-hidden flex flex-col bg-white text-black">
      
      <ChatHeader
        onClose={handleCloseChat}
        onBack={showForm ? null : handleBack}
      />

      <div className="flex-1 overflow-y-auto">
        {showForm ? (
          <Form onChatStart={handleFormSubmit} chatbotId={chatbotId} />
        ) : (
          <>
            <MessageList messages={messages} />
            <div ref={bottomRef} />
          </>
        )}
      </div>

      {!showForm && <MessageInput onSend={handleSendMessage} />}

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

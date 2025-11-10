import { useState, useEffect } from "react";
import ChatIcon from "./ChatIcon";
import ChatDashboard from "./ChatDashboard";
import Form from "./Form";
import echo from "../utilities/echo"; //  import echo

export function ChatContainer() {
  const [isOpen, setIsOpen] = useState(false);
  const [hasPreviousChat, setHasPreviousChat] = useState(false);
  const [customerData, setCustomerData] = useState(null);

  // detect chatbotId dynamically from URL (optional)
  const chatbotId = window.location.pathname.split("/").pop();

  //  join presence channel when customerData exists
  useEffect(() => {
    if (!customerData || !chatbotId) return;

    const channelName = `presence-chatbot-${chatbotId}`;
    const channel = echo.join(channelName);

    channel.here((users) => {
      console.log("Currently online customers:", users);
    });

    channel.joining((user) => {
      console.log("New customer joined:", user);
    });

    channel.leaving((user) => {
      console.log("Customer left:", user);
    });

    // cleanup when chat window closes / page unloads
    return () => {
      echo.leave(channelName);
    };
  }, [customerData, chatbotId]);

  //  check if user has chatted before
  useEffect(() => {
    const savedChat = JSON.parse(localStorage.getItem("chat_customer"));
    if (savedChat) {
      setHasPreviousChat(true);
      setCustomerData(savedChat);
    }
  }, []);

  //  when form finishes, open chat window directly
  const handleChatStart = (data) => {
    setCustomerData(data);
    setHasPreviousChat(true);
    localStorage.setItem("chat_customer", JSON.stringify(data));
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 rounded-4xl shadow-lg bg-[rgb(246,246,247)]">
      {!isOpen && <ChatIcon onClick={() => setIsOpen(true)} />}

      {isOpen && (
        <div className="w-[360px] h-[500px] bg-white rounded-2xl overflow-hidden shadow-xl border border-gray-200">
          {hasPreviousChat ? (
            <ChatDashboard
              onClose={() => setIsOpen(false)}
              customer={customerData}
            />
          ) : (
            <Form onChatStart={handleChatStart} />
          )}
        </div>
      )}
    </div>
  );
}

export default ChatContainer;

import { useState, useEffect } from "react";
import { getMessages, sendMessage } from "../chatbot/api"; // fixed correct import

const useChat = () => {
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isBotTyping, setIsBotTyping] = useState(false);

  useEffect(() => {
    const fetchMessages = async () => {
      try {
        const data = await getMessages();
        setMessages(data);
      } catch (error) {
        console.error("Error fetching messages:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchMessages();
  }, []);

  const handleSendMessage = async ({ message, file }) => {
    const userMessage = {
      text: message,
      file,
      sender: "user",
      timestamp: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setIsBotTyping(true);

    try {
      const botResponse = await sendMessage(userMessage);

      setTimeout(() => {
        const botMessage = {
          text: botResponse.message || "Thanks for your message!",
          sender: "bot",
          timestamp: new Date().toISOString(),
        };
        setMessages((prev) => [...prev, botMessage]);
        setIsBotTyping(false);
      }, 1500);
    } catch (error) {
      console.error("Error sending or receiving message:", error);
      setIsBotTyping(false);
    }
  };

  return { messages, isLoading, isBotTyping, handleSendMessage };
};

export default useChat;

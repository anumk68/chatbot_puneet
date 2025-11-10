// src/hooks/useChat.js
import { useState, useEffect, useCallback } from "react";
import axios from "axios";

export default function useChat(user) {
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  //  Fetch all conversations with messages
  const fetchMessages = useCallback(async () => {
    if (!user?.token) return;
    setIsLoading(true);
    try {
      const res = await axios.get(
        "https://digirush.chat/api/conversations-with-messages",
        {
          headers: {
            Authorization: `Bearer ${user.token}`,
          },
        }
      );
      if (res.data.success) {
        // flatten all messages from all conversations
        const allMessages = res.data.data.flatMap((conv) => conv.messages);
        setMessages(allMessages);
      }
    } catch (error) {
      console.error("Failed to fetch messages:", error);
    } finally {
      setIsLoading(false);
    }
  }, [user?.token]);

  //  Poll every 5 seconds
  useEffect(() => {
    fetchMessages();
    const interval = setInterval(fetchMessages, 5000);
    return () => clearInterval(interval);
  }, [fetchMessages]);

  //  Send message via PHP API
  const handleSendMessage = useCallback(
    async ({ conversation_id, message }) => {
      if (!user?.token) return;

      try {
        const res = await axios.post(
          "https://digirush.chat/api/send-message",
          { conversation_id, message },
          {
            headers: {
              Authorization: `Bearer ${user.token}`,
            },
          }
        );

        if (res.data.success) {
          setMessages((prev) => [...prev, res.data.data]);
        }
      } catch (error) {
        console.error("Send message failed:", error);
      }
    },
    [user?.token]
  );

  return { messages, handleSendMessage, isLoading };
}

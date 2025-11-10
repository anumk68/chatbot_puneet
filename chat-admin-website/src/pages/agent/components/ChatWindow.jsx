import React, { useEffect, useRef, useMemo } from "react";
import axios from "axios";

const ChatWindow = ({
  activeConversation,
  messages,
  setMessages,
  isLoading,
  user,
  socket,
  onlineCustomers = [],
}) => {
  const bottomRef = useRef(null);

  /* 🔹 Fetch all messages for this conversation */
  const fetchMessages = async (conversationId) => {
    try {
      const res = await axios.get(
        `http://localhost:6001/api/messages/${conversationId}`
      );
      if (res.data?.success) {
        setMessages(res.data.data || []);
      } else {
        setMessages([]);
      }
    } catch (err) {
      console.error("❌ Error fetching messages:", err);
    }
  };

  /* 🔊 Listen for real-time new messages */
  useEffect(() => {
    if (!socket || !activeConversation?.id) return;

    const conversationId = activeConversation.id;

<<<<<<< HEAD
    //  Join room
    socket.emit("join_conversation", conversationId);

    //  Load initial messages
    fetchMessages(conversationId);

    //  Handle incoming messages (prevent duplicates)
=======
    // ✅ Join room
    socket.emit("join_conversation", conversationId);

    // ✅ Load initial messages
    fetchMessages(conversationId);

    // ✅ Handle incoming messages (prevent duplicates)
>>>>>>> 329ce0e6b3e75704cf34199b59365749b974fc93
    const handleNewMessage = (msg) => {
      if (msg.conversation_id !== conversationId) return;
      setMessages((prev) => {
        const exists = prev.some(
          (m) =>
            m.id === msg.id ||
            m.temp_id === msg.temp_id ||
            (m.message === msg.message &&
              m.sender_id === msg.sender_id &&
<<<<<<< HEAD
              Math.abs(new Date(m.created_at) - new Date(msg.created_at)) <
                1000)
=======
              Math.abs(new Date(m.created_at) - new Date(msg.created_at)) < 1000)
>>>>>>> 329ce0e6b3e75704cf34199b59365749b974fc93
        );
        if (exists) return prev;
        return [...prev, msg];
      });
    };

<<<<<<< HEAD
    //  Reset listeners cleanly
=======
    // ✅ Reset listeners cleanly
>>>>>>> 329ce0e6b3e75704cf34199b59365749b974fc93
    socket.off("new_message", handleNewMessage);
    socket.on("new_message", handleNewMessage);

    return () => {
      socket.off("new_message", handleNewMessage);
      socket.emit("leave_conversation", conversationId);
    };
  }, [socket, activeConversation?.id]);

  /* 🔹 Scroll to bottom on message update */
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  /* 🔍 Remove any duplicates before rendering (safety filter) */
  const uniqueMessages = useMemo(() => {
    const seen = new Set();
    return messages.filter((msg) => {
      const key = `${msg.id || msg.temp_id || msg.message}-${msg.created_at}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }, [messages]);

  /* 🧱 If no conversation selected */
  if (!activeConversation)
    return (
      <div className="flex-1 flex items-center justify-center text-gray-400">
        Select a conversation to start chatting
      </div>
    );

  /* 🔹 Check if customer is online */
  const customerOnline = onlineCustomers.some(
    (cust) =>
      cust.temp_user_id === activeConversation.temp_user_id ||
      cust.id === activeConversation.customer_id
  );

  return (
    <div className="flex-1 flex flex-col bg-gray-50 overflow-hidden border-l border-gray-200">
      {/* 🧭 Header */}
      <div className="p-4 border-b bg-white shadow-sm flex justify-between items-center">
        <div>
          <h2 className="font-semibold text-gray-900 text-lg flex items-center gap-2">
            {activeConversation.user_one || activeConversation.temp_user_id}
            <span
              className={`text-xs px-2 py-0.5 rounded-full ${
                customerOnline
                  ? "bg-green-100 text-green-700"
                  : "bg-gray-100 text-gray-500"
              }`}
            >
              {customerOnline ? "Online" : "Offline"}
            </span>
          </h2>

          <p className="text-xs text-gray-500">
            Conversation ID:{" "}
            <span className="font-mono text-gray-700">
              {activeConversation?.id}
            </span>
          </p>
        </div>
      </div>

      {/* 💬 Message List */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50">
        {uniqueMessages.map((msg, index) => {
          const isAgent =
            msg.sender_type === "agent" || msg.sender_id === user?.id;

          return (
            <div
<<<<<<< HEAD
              key={`${msg.id || msg.temp_id || index}-${
                msg.created_at
              }-${index}`}
=======
              key={`${msg.id || msg.temp_id || index}-${msg.created_at}-${index}`}
>>>>>>> 329ce0e6b3e75704cf34199b59365749b974fc93
              className={`flex ${isAgent ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-xs md:max-w-md px-4 py-2 rounded-2xl shadow-md ${
                  isAgent
                    ? "bg-blue-600 text-white rounded-br-none"
                    : "bg-white text-gray-900 rounded-bl-none border border-gray-200"
                }`}
              >
                <p className="text-sm leading-snug break-words">
                  {msg.message}
                </p>
                <p
                  className={`text-[10px] mt-1 ${
                    isAgent
                      ? "text-blue-100 text-right"
                      : "text-gray-400 text-left"
                  }`}
                >
                  {msg.created_at
                    ? new Date(msg.created_at).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })
                    : ""}
                </p>
              </div>
            </div>
          );
        })}

        <div ref={bottomRef}></div>
      </div>
    </div>
  );
};

export default ChatWindow;
<<<<<<< HEAD
=======

>>>>>>> 329ce0e6b3e75704cf34199b59365749b974fc93

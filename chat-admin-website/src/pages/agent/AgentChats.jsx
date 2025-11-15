// frontend/pages/AgentChats.jsx
import React, { useState, useEffect, useRef } from "react";
import { io } from "socket.io-client";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useSelector } from "react-redux";
import {
  sendMessage,
  createConversation,
  getMessages,
  getConversations,
} from "../../api/chatapi/chatfullapi.js";

import ChatList from "./components/ChatList.jsx";
import ChatWindow from "./components/ChatWindow.jsx";
import ChatInput from "./components/ChatInput.jsx";
import ErrorToast from "./components/ErrorToast.jsx";
import RightPanel from "./components/RightPanel.jsx";

const AgentChats = () => {
  const [chatInput, setChatInput] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);
  const [messages, setMessages] = useState([]);
  const [conversations, setConversations] = useState([]);
  const [activeConversation, setActiveConversation] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [socket, setSocket] = useState(null);
  const [onlineCustomers, setOnlineCustomers] = useState([]);

  const user = useSelector((state) => state.auth.user);
  const fileInputRef = useRef();

  //  Setup socket connection
  useEffect(() => {
    if (!user?.id) return;
    const SOCKET_URL =
      import.meta.env.VITE_SOCKET_URL || "http://localhost:6001";
    const s = io(SOCKET_URL, { transports: ["websocket", "polling"] });
    setSocket(s);

    s.emit("agent_join", { agent_id: user.id });

    s.on("customer_assigned", async (payload) => {
      toast.info(payload.message || "New customer assigned");
      await startChatWithCustomer(payload);
    });

    s.on("online_customers_list", (data) => setOnlineCustomers(data || []));
    s.emit("get_online_customers");
    console.log("onlinecustomers",onlineCustomers)

    return () => s.disconnect();
  }, [user?.id]);

  //  Join active conversation room
  useEffect(() => {
    if (socket && activeConversation?.id) {
      socket.emit("join_conversation", activeConversation.id);
    }
  }, [socket, activeConversation]);

  //  Listen for incoming messages
  useEffect(() => {
    if (!socket) return;

    socket.on("new_message", (msg) => {
      if (msg.conversation_id === activeConversation?.id) {
        setMessages((prev) => [...prev, msg]);
      }
    });

    return () => socket.off("new_message");
  }, [socket, activeConversation]);

  //  Fetch all conversations
  const fetchConversations = async () => {
    try {
      if (!user?.id) return;
      setIsLoading(true);
      const res = await getConversations(user.id);
      if (res.success) setConversations(res.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (user?.id) fetchConversations();
  }, [user]);

  //  Fetch messages
  const fetchMessages = async (conversationId) => {
    try {
      setIsLoading(true);
      const res = await getMessages(conversationId);
      if (res.success) setMessages(res.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (activeConversation?.id) fetchMessages(activeConversation.id);
  }, [activeConversation]);

  //  Start chat with new customer
  const startChatWithCustomer = async ({ customer_id }) => {
    try {
      setIsLoading(true);
      const res = await createConversation(customer_id, user.id);
      if (res.success) {
        const newConv = res.data;
        setConversations((prev) =>
          prev.some((c) => c.id === newConv.id) ? prev : [newConv, ...prev]
        );
        toast.success("New customer chat available!");
      }
    } catch (err) {
      setError("Failed to start chat");
    } finally {
      setIsLoading(false);
    }
  };

  //  Send message
  const handleSend = async () => {
    if (!chatInput.trim() || !activeConversation?.id) return;

    try {
      const res = await sendMessage(
        activeConversation.id,
        chatInput,
        user.id,
        "agent"
      );

      if (res.success) {
        const sentMsg = res.data;
        setMessages((prev) => [...prev, sentMsg]);
        setChatInput("");
      } else {
        toast.error("Message not sent");
      }
    } catch (err) {
      console.error(err);
      setError("Failed to send message");
    }
  };

  if (!user)
    return (
      <div className="flex items-center justify-center h-screen text-gray-600">
        Please login to continue.
      </div>
    );

  return (
    <section className="flex h-[100%] bg-white text-gray-800">
      <ToastContainer position="top-right" autoClose={3000} />
      {error && <ErrorToast error={error} setError={setError} />}

      {/* Left - Chat List */}
      <ChatList
        conversations={conversations}
        activeConversation={activeConversation}
        setActiveConversation={setActiveConversation}
        fetchConversations={fetchConversations}
        isLoading={isLoading}
        socket={socket}
      />

      {/* Middle - Chat Window */}
      <div className="flex flex-col flex-1 border-x border-gray-200">
        {activeConversation ? (
          <>
            <ChatWindow
              activeConversation={activeConversation}
              messages={messages}
              isLoading={isLoading}
              user={user}
              socket={socket}
              onlineCustomers={onlineCustomers}
              setMessages={setMessages}
            />
            <ChatInput
              chatInput={chatInput}
              setChatInput={setChatInput}
              activeConversation={activeConversation}
              user={user}
              socket={socket}
              setMessages={setMessages}
              showEmojiPicker={showEmojiPicker}
              setShowEmojiPicker={setShowEmojiPicker}
              fileInputRef={fileInputRef}
              selectedFile={selectedFile}
              setSelectedFile={setSelectedFile}
            />
          </>
        ) : (
          <div className="flex flex-1 items-center justify-center text-gray-400 text-lg">
            👈 Select a chat to start conversation
          </div>
        )}
      </div>

      {/* Right - Info Panel */}
      <RightPanel activeConversation={activeConversation} />
    </section>
  );
};

export default AgentChats;

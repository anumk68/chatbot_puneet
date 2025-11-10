import axios from "axios";

// 🔹 Base URL: Node.js backend ka
const BASE_URL = import.meta.env.VITE_NODE_BASE_URL || "http://localhost:6001";

/**
 *  1. Get all conversations assigned to a specific agent
 * Example: GET /api/conversations/45
 */
export const getConversations = async (agentId) => {
  const res = await axios.get(`${BASE_URL}/api/conversations/agent/${agentId}`);
  return res.data;
};

/**
 *  2. Get all messages of a conversation
 * Example: GET /api/messages/12
 */
export const getMessages = async (conversationId) => {
  try {
    const res = await fetch(`http://localhost:6001/api/messages/${conversationId}`);
    const data = await res.json();
    return data;
  } catch (error) {
    return { success: false, error: error.message };
  }
};


/**
 *  3. Create a new conversation
 * (Used when a customer is assigned to an agent)
 * Example: POST /api/conversations/start
 */
export const createConversation = async (customer_id, agent_id) => {
  const res = await axios.post(`${BASE_URL}/api/conversations/start`, {
    customer_id,
    agent_id,
  });
  return res.data;
};

/**
 *  4. Send a new message inside a conversation
 * Example: POST /api/messages/send
 */
export const sendMessage = async (conversation_id, message, sender_id, sender_type) => {
  const res = await axios.post(`${BASE_URL}/messages/send`, {
    conversation_id,
    message,
    sender_id,
    sender_type,
  });
  // 🔹 Normalize response for frontend
  return { success: true, data: res.data };
};
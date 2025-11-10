import axios from "axios";

const BASE_URL = "https://digirush.chat/api";

/**
 *  Fetch all messages for a specific chatbot or conversation
 * @param {string|number} chatbotId
 * @param {string|number} conversationId
 */
export const getMessages = async (chatbotId, conversationId) => {
  try {
    const { data } = await axios.get(`${BASE_URL}/${chatbotId}/messages`, {
      params: { conversation_id: conversationId },
    });
    return data;
  } catch (error) {
    console.error(" Error fetching messages:", error);
    throw error;
  }
};

/**
 *  Send a message to the backend
 * @param {string|number} chatbotId
 * @param {object} messageData
 * Example:
 * { conversation_id: 3, message: "Hello!" }
 */
export const sendMessage = async (chatbotId, messageData) => {
  try {
    const { data } = await axios.post(
      `${BASE_URL}/${chatbotId}/messages`,
      messageData
    );
    return data;
  } catch (error) {
    console.error(" Error sending message:", error);
    throw error;
  }
};

/**
 *  Submit Pre-Chat Form
 * API: POST https://digirush.chat/api/{chatbotId}/prechat
 * Example body:
 * { "name": "John", "email": "john@example.com", "status": "active" }
 */
export const submitPreChatForm = async (chatbotId, formData) => {
  try {
    const { data } = await axios.post(
      `${BASE_URL}/${chatbotId}/prechat`,
      formData
    );
    return data;
  } catch (error) {
    console.error(" Error submitting prechat form:", error);
    throw error;
  }
};

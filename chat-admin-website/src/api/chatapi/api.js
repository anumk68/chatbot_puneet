// src/services/api.js

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "https://digirush.chat/api";

/* ------------------ TOKEN MANAGEMENT ------------------ */
export const getAuthToken = () => {
  try {
    const user = localStorage.getItem("user");
    if (user) {
      const userData = JSON.parse(user);
      return userData.token || userData.access_token || null;
    }
  } catch (error) {
    console.error("Error getting auth token:", error);
  }
  return null;
};

/* ------------------ COMMON HEADERS ------------------ */
const getHeaders = (isJson = true) => {
  const token = getAuthToken();
  const headers = {
    Accept: "application/json",
  };
  if (token) headers.Authorization = `Bearer ${token}`;
  if (isJson) headers["Content-Type"] = "application/json";
  return headers;
};

/* ------------------ HANDLE API RESPONSE ------------------ */
const handleResponse = async (response) => {
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(
      data.message || data.error || `HTTP error: ${response.status}`
    );
  }
  return data;
};

/* ------------------ CREATE NEW CONVERSATION ------------------ */
export const createConversation = async (chatbotId, userId) => {
  try {
    const response = await fetch(`${API_BASE_URL}/${chatbotId}/conversations`, {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify({ user_id: userId }),
    });
    return await handleResponse(response);
  } catch (error) {
    console.error("Error creating conversation:", error);
    throw error;
  }
};

/* ------------------ FETCH CONVERSATIONS ------------------ */
export const getConversations = async (chatbotId) => {
  try {
    const response = await fetch(
      `${API_BASE_URL}/${chatbotId}/conversations-with-messages`,
      {
        method: "GET",
        headers: getHeaders(),
      }
    );
    return await handleResponse(response);
  } catch (error) {
    console.error("Error fetching conversations:", error);
    return { success: false, data: [] };
  }
};

/* ------------------ FETCH MESSAGES FOR CONVERSATION ------------------ */
export const getMessages = async (chatbotId, conversationId) => {
  try {
    const response = await fetch(
      `${API_BASE_URL}/${chatbotId}/messages?conversation_id=${conversationId}`,
      {
        method: "GET",
        headers: getHeaders(),
      }
    );
    return await handleResponse(response);
  } catch (error) {
    console.error("Error fetching messages:", error);
    return { success: false, data: [] };
  }
};

/* ------------------ SEND MESSAGE (with optional file) ------------------ */
export const sendMessage = async (
  chatbotId,
  conversationId,
  message,
  file = null
) => {
  try {
    let headers = getHeaders(false); // false because FormData does not need Content-Type

    let body;
    if (file) {
      body = new FormData();
      body.append("conversation_id", conversationId);
      body.append("message", message);
      body.append("file", file);
    } else {
      body = JSON.stringify({ conversation_id: conversationId, message });
      headers["Content-Type"] = "application/json";
    }

    const response = await fetch(`${API_BASE_URL}/${chatbotId}/messages`, {
      method: "POST",
      headers,
      body,
    });

    return await handleResponse(response);
  } catch (error) {
    console.error("Error sending message:", error);
    throw error;
  }
};

/* ------------------ SAVE PRECHAT FORM ------------------ */
export const savePreChat = async (chatbotId, data) => {
  try {
    const response = await fetch(`${API_BASE_URL}/${chatbotId}/prechat`, {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    return await handleResponse(response);
  } catch (error) {
    console.error("Error saving prechat form:", error);
    throw error;
  }
};

/* ------------------ FETCH CHATBOT ID ------------------ */
export const getChatbotId = async (websiteUrl) => {
  try {
    const response = await fetch(
      `${API_BASE_URL}/get-chatbot-id?website=${encodeURIComponent(
        websiteUrl
      )}`,
      {
        method: "GET",
        headers: getHeaders(),
      }
    );
    return await handleResponse(response);
  } catch (error) {
    console.error("Error fetching chatbot id:", error);
    return { success: false, chatbot_id: null };
  }
};

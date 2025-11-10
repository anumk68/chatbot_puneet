// src/services/api.js

// API base URL
const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "https://digirush.chat/api";

// Function to get authentication token from localStorage
export const getAuthToken = () => {
  try {
    const user = localStorage.getItem("user");
    if (!user) return null;

    const parsed = JSON.parse(user);
    return parsed?.token || parsed?.access_token || null;
  } catch (error) {
    console.error("Error getting auth token:", error);
    return null;
  }
};

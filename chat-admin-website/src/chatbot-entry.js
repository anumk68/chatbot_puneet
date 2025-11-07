import React from "react";
import ReactDOM from "react-dom/client";
import App from "./chatbot/App";

// Find the chatbot root div
const root = document.getElementById("chatbot-root");

// Render your chatbot app
ReactDOM.createRoot(root).render(<App />);

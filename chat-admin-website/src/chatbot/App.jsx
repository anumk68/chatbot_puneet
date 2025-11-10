import React, { useState, useEffect } from "react";
import Form from "./components/Form";
import ChatDashboard from "./components/ChatDashboard";

const App = () => {
  const [chatStarted, setChatStarted] = useState(false);
  const [chatData, setChatData] = useState(null);

  useEffect(() => {
    const saved = localStorage.getItem("chat_customer");
    if (saved) {
      setChatData(JSON.parse(saved));
      setChatStarted(true);
    }
  }, []);

  return (
    <div style={{ fontFamily: "sans-serif" }}>
      {!chatStarted ? (
        <Form onSubmit={(data) => {
          setChatData(data);
          setChatStarted(true);
        }} />
      ) : (
        <ChatDashboard chatData={chatData} />
      )}
    </div>
  );
};

export default App;

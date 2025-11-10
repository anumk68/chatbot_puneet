import React, { useEffect, useRef } from "react";

const MessageList = ({ messages = [], theme = "light" }) => {
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const isDark = theme === "dark";

  const userBubbleStyle = {
    backgroundColor: isDark ? "#1f1f1f" : "#e6f7ff",
    color: isDark ? "#ffffff" : "#000000",
    alignSelf: "flex-end",
  };

  const botBubbleStyle = {
    backgroundColor: isDark ? "#2a2a2a" : "#f2f2f2",
    color: isDark ? "#ffffff" : "#000000",
    alignSelf: "flex-start",
  };

  return (
    <div
      className="flex flex-col gap-2 p-4 overflow-y-auto"
      style={{
        backgroundColor: isDark ? "#000000" : "#ffffff",
        color: isDark ? "#ffffff" : "#000000",
        transition: "all 0.3s ease",
        height: "100%",
      }}
    >
      {messages.length === 0 ? (
        <p
          className="text-center text-gray-400"
          style={{
            color: isDark ? "#cccccc" : "#777777",
          }}
        >
          No messages yet.
        </p>
      ) : (
        messages.map((msg, i) => (
          <div
            key={i}
            className="max-w-[80%] px-4 py-2 rounded-2xl mb-2 break-words shadow-sm"
            style={msg.sender === "user" ? userBubbleStyle : botBubbleStyle}
          >
            <p>{msg.message}</p>
            <span
              className="text-xs block mt-1 opacity-60"
              style={{
                color: isDark ? "#cccccc" : "#666666",
              }}
            >
              {new Date(msg.created_at).toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
              })}
            </span>
          </div>
        ))
      )}

      <div ref={bottomRef} />
    </div>
  );
};

export default MessageList;

import React from "react";
import EmojiPicker from "emoji-picker-react";
import axios from "axios";

const ChatInput = ({
  chatInput,
  setChatInput,
  activeConversation,
  user,
  socket,
  setMessages,
  showEmojiPicker,
  setShowEmojiPicker,
  fileInputRef,
  selectedFile,
  setSelectedFile,
}) => {
  /* 🔹 Send Message Handler */
  const handleSend = async () => {
    const text = chatInput.trim();
    if (!text || !activeConversation) return;

    try {
      // 1️⃣ Send message to backend
      const res = await axios.post("http://localhost:6001/api/messages/send", {
        conversation_id: activeConversation.id,
        message: text,
        sender_id: user.id,
        sender_type: 'agent',
      });

      if (res.data?.success) {
        const newMsg = res.data.data;

        // 2️⃣ Instantly update chat locally
        setMessages((prev) => [...prev, newMsg]);

        // 3️⃣ Emit socket event (optional, usually backend does it already)
        socket?.emit("new_message", newMsg);

        // 4️⃣ Reset input
        setChatInput("");
        setSelectedFile(null);
      }
    } catch (err) {
      console.error("Send message failed:", err);
    }
  };

  return (
    <div className="p-4 border-t bg-white">
      {/* 📎 File Preview */}
      {selectedFile && (
        <div className="mb-2 text-sm flex justify-between bg-blue-50 p-2 rounded">
          <span>📎 {selectedFile.name}</span>
          <button
            onClick={() => setSelectedFile(null)}
            className="text-red-500 text-xs"
          >
            ✖ Remove
          </button>
        </div>
      )}

      <div className="relative flex items-center">
        {/* 📝 Message Input */}
        <input
          type="text"
          value={chatInput}
          onChange={(e) => setChatInput(e.target.value)}
          placeholder="Type your message..."
          className="flex-1 p-3 border rounded-lg focus:ring focus:ring-blue-200"
          onKeyDown={(e) => e.key === "Enter" && handleSend()}
        />

        {/* 😊 Emoji Picker */}
        <button
          onClick={() => setShowEmojiPicker((p) => !p)}
          className="ml-2 text-gray-600"
        >
          😊
        </button>

        {/* 📎 File Upload */}
        <input
          type="file"
          ref={fileInputRef}
          hidden
          onChange={(e) => setSelectedFile(e.target.files[0])}
        />

        {/* 🚀 Send Button */}
        <button
          onClick={handleSend}
          disabled={!chatInput.trim()}
          className="ml-2 bg-blue-600 text-white px-4 py-2 rounded-lg disabled:opacity-50"
        >
          Send
        </button>

        {/* 😀 Emoji Picker Panel */}
        {showEmojiPicker && (
          <div className="absolute bottom-12 left-0 z-50">
            <EmojiPicker
              onEmojiClick={(e) => setChatInput((prev) => prev + e.emoji)}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default ChatInput;

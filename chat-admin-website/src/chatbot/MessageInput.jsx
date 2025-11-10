import { useState, useRef } from "react";
import { Paperclip, Send, Smile, Loader2 } from "lucide-react";
import icon from "../assets/icon.png";

const MessageInput = ({ onSend, theme = "light" }) => {
  const [message, setMessage] = useState("");
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!message.trim()) return;
    onSend(message);
    setMessage("");
  };

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);

    try {
      const formData = new FormData();
      formData.append("file", file);

      // Optional: if your backend expects chatbot_id or customer_id
      // formData.append("chatbot_id", localStorage.getItem("chatbot_id"));
      // formData.append("customer_id", JSON.parse(localStorage.getItem("chat_customer"))?.temp_user_id);

      // Upload to your Laravel API
      const res = await fetch("https://digirush.chat/api/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();

      if (data?.file_url) {
        onSend({
          message: "",
          file: data.file_url,
          type: "file",
        });
      } else {
        console.error(" File upload failed:", data);
      }
    } catch (err) {
      console.error(" Error uploading file:", err);
    } finally {
      setUploading(false);
      fileInputRef.current.value = null;
    }
  };

  return (
    <div
      className={`w-full px-4 py-3 border-t ${
        theme === "dark" ? "bg-gray-800 border-gray-700" : "bg-[rgb(246,246,247)] border-gray-200"
      }`}
    >
      <form onSubmit={handleSubmit}>
        <div
          className={`flex items-center rounded-full px-3 py-1.5 shadow-sm ${
            theme === "dark" ? "bg-gray-700 border border-gray-600" : "bg-white border border-gray-400"
          }`}
        >
          <button
            type="button"
            className="text-gray-600 hover:text-black p-1 mx-1 cursor-pointer"
            title="Emoji"
          >
            <Smile size={18} />
          </button>

          <input
            type="text"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Write a message..."
            className={`flex-1 outline-none px-2 py-1 text-sm ${
              theme === "dark" ? "bg-gray-700 text-white placeholder-gray-400" : "bg-white text-black"
            }`}
          />

          <button
            type="button"
            onClick={() => fileInputRef.current.click()}
            className="text-blue-600 hover:text-black p-1 mx-1 cursor-pointer"
            title="Attach file"
          >
            {uploading ? (
              <Loader2 size={18} className="animate-spin text-gray-400" />
            ) : (
              <Paperclip size={18} />
            )}
            <input
              ref={fileInputRef}
              type="file"
              onChange={handleFileChange}
              className="hidden"
            />
          </button>

          <button
            type="submit"
            className="text-blue-600 hover:text-blue-700 p-1 cursor-pointer"
            title="Send"
          >
            <Send size={18} />
          </button>
        </div>
      </form>

      <div className="flex items-center justify-center font-semibold text-xs text-gray-500 text-center py-2 gap-1">
        <span>Powered by</span>
        <img src={icon} alt="Digirush" className="w-4 h-4 rounded-full" />
        <span className="text-black">Digirush</span>
      </div>
    </div>
  );
};

export default MessageInput;

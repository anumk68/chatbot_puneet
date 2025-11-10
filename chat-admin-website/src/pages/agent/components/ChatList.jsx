import React, { useEffect } from "react";

const ChatList = ({
  conversations,
  activeConversation,
  setActiveConversation,
  fetchConversations,
  isLoading,
  socket,
}) => {
  // 🔄 Socket se list auto refresh jab koi online/offline ho
  useEffect(() => {
    if (!socket) return;

    socket.on("online_customers_list", () => fetchConversations());
    socket.on("customer_status_update", () => fetchConversations());
    socket.on("assignment_deleted", () => fetchConversations());

    return () => {
      socket.off("online_customers_list");
      socket.off("customer_status_update");
      socket.off("assignment_deleted");
    };
  }, [socket]);

  return (
    <div className="w-1/4 border-r border-gray-200 flex flex-col">
      <div className="p-4 border-b flex justify-between items-center">
        <h3 className="font-semibold text-gray-800">Chats</h3>
        <button
          onClick={fetchConversations}
          disabled={isLoading}
          className="text-blue-600 text-sm hover:underline disabled:opacity-50"
        >
          Refresh
        </button>
      </div>

      <div className="flex-1 overflow-y-auto">
        {isLoading ? (
          <div className="flex justify-center p-4">Loading...</div>
        ) : conversations.length ? (
          conversations.map((conv) => (
            <div
              key={conv.id}
              onClick={() => setActiveConversation(conv)}
              className={`p-4 border-b cursor-pointer hover:bg-gray-50 ${
                activeConversation?.id === conv.id ? "bg-blue-50" : ""
              }`}
            >
              <div className="flex justify-between items-center">
                <p className="font-medium">{conv.user_one|| conv.temp_user_id}</p>
                <span
                  className={`text-xs ${
                    conv.customer_status === "online" ? "text-green-600" : "text-gray-400"
                  }`}
                >
                  {conv.customer_status}
                </span>
              </div>
              <p className="text-xs text-gray-500 truncate">{conv.last_message}</p>
            </div>
          ))
        ) : (
          <div className="text-center p-4 text-gray-500">No conversations</div>
        )}
      </div>
    </div>
  );
};

export default ChatList;

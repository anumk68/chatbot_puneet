import React from "react";

const Skeleton = ({ className }) => (
  <div className={`bg-gray-200 animate-pulse rounded ${className}`} />
);

const ChatsPage = () => {
  const messages = [
    {
      id: 1,
      name: "Tina Cornell",
      message: "Let’s have a look at some white ones!",
      time: "15s",
      avatar: "https://randomuser.me/api/portraits/women/44.jpg",
      type: "image",
    },
    {
      id: 2,
      name: "Robert Edwards",
      message: "That’s great, thanks",
      time: "30s",
      avatar: "R",
      type: "initial",
      color: "bg-purple-500",
    },
    {
      id: 3,
      name: "Nathan Johnson",
      message: "Thank you!",
      time: "45s",
      avatar: "N",
      type: "initial",
      color: "bg-green-500",
    },
  ];

  return (
    <div className="flex h-screen">
     
      <div className="w-64 border-r p-4">
        <h2 className="text-sm font-semibold mb-4">Chats</h2>
        <div className="space-y-4">
          {[1, 2, 3].map((item) => (
            <div key={item} className="flex items-center space-x-3">
              <Skeleton className="w-10 h-10 rounded-full" />
              <div className="flex-1 space-y-2">
                <Skeleton className="w-24 h-3" />
                <Skeleton className="w-32 h-3" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Middle Section */}
      <div className="flex-1 flex items-center justify-center border-r">
        <div className="text-center">
          {/* Chat Messages Preview Box */}
          <div className="bg-white shadow rounded-lg p-6 mb-6 inline-block w-full max-w-md">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className="flex items-center justify-between py-3 border-b last:border-0"
              >
                <div className="flex items-center space-x-3">
                  {/* Avatar */}
                  {msg.type === "image" ? (
                    <img
                      src={msg.avatar}
                      alt={msg.name}
                      className="w-8 h-8 rounded-full"
                    />
                  ) : (
                    <div
                      className={`w-8 h-8 flex items-center justify-center text-white rounded-full ${msg.color}`}
                    >
                      {msg.avatar}
                    </div>
                  )}

                  {/* Name + Message */}
                  <div className="text-left">
                    <p className="text-sm font-semibold">{msg.name}</p>
                    <p className="text-sm text-gray-600">{msg.message}</p>
                  </div>
                </div>

                {/* Timestamp */}
                <span className="text-xs text-gray-400">{msg.time}</span>
              </div>
            ))}
          </div>

          {/* Install Chat Widget Section (restored) */}
          <h2 className="text-lg font-semibold mb-2">
            Install chat widget to start chatting
          </h2>
          <p className="text-sm text-gray-500 mb-4">
            Add a chat widget to your website to connect with visitors browsing your website.
          </p>
          <div className="flex justify-center space-x-3">
            <button className="bg-blue-600 text-white px-4 py-2 rounded">
              Install chat widget
            </button>
            <button className="border px-4 py-2 rounded">
              Start sample chat
            </button>
          </div>
        </div>
      </div>

      {/* Right Sidebar */}
      <div className="w-80 p-4">
        <div className="space-y-4">
          {[1, 2, 3].map((item) => (
            <div key={item} className="space-y-2">
              <Skeleton className="w-48 h-3" />
              <Skeleton className="w-56 h-3" />
              <Skeleton className="w-32 h-3" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ChatsPage;

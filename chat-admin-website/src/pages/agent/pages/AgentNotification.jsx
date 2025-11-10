import React, { useEffect, useState } from "react";
import { Bell, CheckCircle2, X } from "lucide-react";
import { io } from "socket.io-client";
import axios from "axios";

// Connect socket
const socket = io("http://localhost:6001", {
  transports: ["websocket"],
  reconnection: true,
});

const AgentNotification = ({ agentId }) => {
  const [notifications, setNotifications] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);

  const playSound = () => {
    const audio = new Audio("/notification.mp3");
    audio.play().catch(() => {});
  };

  // Fetch old notifications
  const fetchNotifications = async () => {
    try {
      const res = await axios.get(
        `http://localhost:6001/api/agents/${agentId}/notifications`
      );
      setNotifications(res.data.data || []);
    } catch (err) {
      console.error("Error:", err);
    }
  };

  useEffect(() => {
    if (!agentId) return;

    // Join this agent’s socket room
    socket.emit("join-agent", agentId);

    fetchNotifications();

    // Listen for real-time new assignment
    socket.on("agent-notify", (data) => {
      playSound();
      setNotifications((prev) => [data, ...prev]);
    });

    return () => {
      socket.off("agent-notify");
    };
  }, [agentId]);

  // Clear all
  const clearNotifications = () => setNotifications([]);

  // Delete one
  const deleteNotification = async (id) => {
    await axios.delete(`http://localhost:6001/api/agents/notifications/${id}`);
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  return (
    <div className="relative">
      {/* Bell icon */}
      <button
        onClick={() => setShowDropdown((p) => !p)}
        className="relative bg-white p-2 rounded-full shadow hover:bg-gray-100 transition"
      >
        <Bell className="text-gray-700" size={22} />
        {notifications.length > 0 && (
          <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full px-1.5">
            {notifications.length}
          </span>
        )}
      </button>

      {/* Dropdown */}
      {showDropdown && (
        <div className="absolute right-0 mt-3 w-80 bg-white rounded-xl shadow-lg border border-gray-200 z-50">
          <div className="flex justify-between items-center px-4 py-2 border-b">
            <h3 className="font-semibold text-gray-800 text-sm">Notifications</h3>
            {notifications.length > 0 && (
              <button
                onClick={clearNotifications}
                className="text-xs text-blue-600 hover:underline"
              >
                Clear all
              </button>
            )}
          </div>

          <div className="max-h-64 overflow-y-auto p-3">
            {notifications.length === 0 ? (
              <p className="text-gray-500 text-center text-sm py-4">
                No new notifications
              </p>
            ) : (
              notifications.map((n) => (
                <div
                  key={n.id}
                  className="flex items-start gap-3 bg-gray-50 p-3 mb-2 rounded-lg shadow-sm hover:bg-gray-100 transition"
                >
                  <div className="bg-green-100 p-1 rounded-full">
                    <CheckCircle2 className="text-green-600" size={18} />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm text-gray-700">{n.message}</p>
                    <span className="text-xs text-gray-400">
                      {new Date(n.time).toLocaleTimeString()}
                    </span>
                  </div>
                  <X
                    size={14}
                    className="text-gray-400 cursor-pointer hover:text-gray-600"
                    onClick={() => deleteNotification(n.id)}
                  />
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default AgentNotification;

// src/pages/AgentPopup.jsx
import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import socket from "../../../utilities/socket"; // adjust path if needed

const AgentPopup = ({ agentId }) => {
  const [popupData, setPopupData] = useState(null);

  useEffect(() => {
    // Register agent on socket
    if (agentId) {
      socket.emit("agent_join", { agent_id: agentId });
    }

    // Listen for assigned event
    socket.on("assigned_popup", (data) => {
      setPopupData(data);
      setTimeout(() => setPopupData(null), 5000); // auto-hide in 5 sec
    });

    return () => {
      socket.off("assigned_popup");
    };
  }, [agentId]);

  return (
    <AnimatePresence>
      {popupData && (
        <motion.div
          key="popup"
          initial={{ opacity: 0, y: -50 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -50 }}
          transition={{ duration: 0.4 }}
          className="fixed top-6 right-6 bg-white shadow-2xl rounded-xl border border-gray-200 z-50 w-80 p-4"
        >
          <div className="flex items-start gap-3">
            <div className="bg-blue-600 text-white rounded-full p-2">
              💬
            </div>
            <div>
              <h3 className="font-semibold text-gray-800">
                New Customer Assigned!
              </h3>
              <p className="text-gray-600 text-sm mt-1">
                {popupData.message}
              </p>
              <p className="text-xs text-gray-400 mt-2">
                Chatbot: {popupData.chatbot_id}
              </p>
            </div>
          </div>
          <div className="flex justify-end mt-3">
            <button
              onClick={() => setPopupData(null)}
              className="text-xs px-3 py-1 bg-blue-600 text-white rounded-md hover:bg-blue-700"
            >
              OK
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default AgentPopup;

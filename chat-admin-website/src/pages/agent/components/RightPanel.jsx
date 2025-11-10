import React from "react";

const RightPanel = ({ activeConversation }) => {
  if (!activeConversation)
    return (
      <div className="w-1/4 border-l border-gray-200 bg-gray-50 p-4 text-gray-600">
        Select a chat to view customer details.
      </div>
    );

  return (
    <div className="w-1/4 border-l border-gray-200 bg-gray-50 p-4">
      <h3 className="font-semibold text-gray-700 mb-4">Customer Info</h3>
      <div className="space-y-2 text-sm">
        <p><strong>Name:</strong> {activeConversation?.user_one || "Guest"}</p>
        <p><strong>Email:</strong>{activeConversation?.customer_email || "N/A"}</p>
        <p><strong>Status:</strong> 
          <span className={`ml-1 ${activeConversation.customer_status === "online" ? "text-green-600" : "text-gray-400"}`}>
            {activeConversation.customer_status}
          </span>
        </p>
      </div>
    </div>
  );
};

export default RightPanel;

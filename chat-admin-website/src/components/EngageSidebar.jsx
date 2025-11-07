import React, { useState } from "react";
import { X } from "lucide-react";

const EngageSidebar = ({ isOpen, onClose }) => {
  const [activeTab, setActiveTab] = useState("Traffic"); // default active

  const menuItems = [
    { name: "Traffic", badge: 0, label: "customers" },
    { name: "Campaigns", badge: 5, label: "active" },
    { name: "Goals", badge: 0, label: "active" },
  ];

  return (
    <aside
      className={`
        fixed top-14 left-14 h-[calc(100%-56px)] w-64 bg-black border-r shadow-lg z-40
        transition-transform duration-300 ease-in-out
        ${isOpen ? "translate-x-0" : "-translate-x-full"}
      `}
    >
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-700">
        <h2 className="font-bold text-white">Engage</h2>
        <button
          onClick={onClose}
          className="text-white hover:text-gray-300 text-lg"
        >
          <X size={18} />
        </button>
      </div>

      {/* Menu */}
      <nav className="flex flex-col p-2 text-sm overflow-y-auto h-[calc(100%-56px)]">
        {menuItems.map((item) => (
          <button
            key={item.name}
            onClick={() => setActiveTab(item.name)}
            className={`w-full flex items-center justify-between px-3 py-2 rounded text-left transition
              ${
                activeTab === item.name
                  ? "bg-gray-800 text-white"
                  : "text-gray-400 hover:bg-gray-800 hover:text-white"
              }
            `}
          >
            <span>{item.name}</span>
            <span className="flex items-center gap-1 text-xs text-gray-300">
              <span className="bg-gray-700 px-2 py-0.5 rounded-full">
                {item.badge}
              </span>
              {item.label}
            </span>
          </button>
        ))}
      </nav>
    </aside>
  );
};

export default EngageSidebar;

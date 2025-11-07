import React, { useState } from "react";
import { ChevronDown, ChevronRight, X } from "lucide-react";

const AutomateSidebar = ({ isOpen, onClose }) => {
  const [activeTab, setActiveTab] = useState("Overview");
  const [openDropdowns, setOpenDropdowns] = useState({});

  const toggleDropdown = (name) => {
    setOpenDropdowns((prev) => ({
      ...prev,
      [name]: !prev[name],
    }));
  };

  const menuItems = [
    { name: "Overview", hasDropdown: false },
    { name: "Chatbots", hasDropdown: false },
    {
      name: "Knowledge hub",
      hasDropdown: true,
      children: [
        { name: "All sources", badge: 0 },
        { name: "Websites", badge: 0 },
        { name: "PDF files", badge: 0 },
      ],
    },
    {
      name: "Canned responses",
      hasDropdown: true,
      children: [
        { name: "Responses list" },
        { name: "Suggested responses" },
      ],
    },
    { name: "Routing rules", hasDropdown: false },
    { name: "Workflows", hasDropdown: false, tag: "Beta" },
  ];

  return (
    <aside
     className={`
        fixed top-14 left-14 h-[calc(100%-56px)] w-64 bg-black border-r shadow-lg z-40
        transition-transform duration-300 ease-in-out
        ${isOpen ? "translate-x-0" : "-translate-x-full"}
      `}
    >
      {/* Close button */}
      <div className="flex items-center justify-between p-4 border-b border-gray-700">
        <h2 className="font-bold text-white">Automate</h2>
        <button
          onClick={onClose}
          className="text-white hover:text-gray-300 text-lg"
        >
          <X size={18} />
        </button>
      </div>

      <nav className="flex flex-col p-2 text-sm overflow-y-auto h-[calc(100%-56px)]">
        {menuItems.map((item) => (
          <div key={item.name}>
            {/* Parent item */}
            <button
              onClick={() =>
                item.hasDropdown ? toggleDropdown(item.name) : setActiveTab(item.name)
              }
              className={`w-full flex items-center justify-between px-3 py-2 rounded transition
                ${
                  activeTab === item.name
                    ? "bg-gray-800 text-white"
                    : "text-gray-400 hover:text-white hover:bg-gray-800"
                }`}
            >
              <span>{item.name}</span>
              <div className="flex items-center gap-2">
                {item.tag && (
                  <span className="text-xs bg-indigo-700 px-2 py-0.5 rounded-full">
                    {item.tag}
                  </span>
                )}
                {item.hasDropdown &&
                  (openDropdowns[item.name] ? (
                    <ChevronDown size={14} />
                  ) : (
                    <ChevronRight size={14} />
                  ))}
              </div>
            </button>

            {/* Dropdown children */}
            {item.hasDropdown && openDropdowns[item.name] && (
              <div className="ml-5 mt-1 flex flex-col gap-1">
                {item.children.map((child) => (
                  <button
                    key={child.name}
                    onClick={() => setActiveTab(child.name)}
                    className={`w-full flex items-center justify-between px-2 py-1.5 rounded text-left text-sm transition
                      ${
                        activeTab === child.name
                          ? "text-white"
                          : "text-gray-400 hover:text-white"
                      }`}
                  >
                    <span>{child.name}</span>
                    {child.badge !== undefined && (
                      <span className="text-xs bg-gray-700 px-2 py-0.5 rounded-full">
                        {child.badge}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>
        ))}
      </nav>
    </aside>
  );
};

export default AutomateSidebar;

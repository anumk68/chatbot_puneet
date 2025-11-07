import React, { useState, useEffect } from "react";
import axios from "axios";
import { useActiveAgents, useUpdateAgentStatus } from "../../api/users/userapi";
import { getAuthToken } from "../../api/tokenapi/authtokenapi";
import socket from "../../utilities/socket";

const AssignCustomers = () => {
  const [selectedAgent, setSelectedAgent] = useState("");
  const [selectedCustomer, setSelectedCustomer] = useState("");
  const [assignedPairs, setAssignedPairs] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [chatbotId, setChatbotId] = useState(null);
  const [assigning, setAssigning] = useState(false);

  const { data: agents = [], isLoading, isError, error } = useActiveAgents();
  const { mutate } = useUpdateAgentStatus();

  const API_BASE_URL =
    import.meta.env.VITE_API_BASE_URL || "https://digirush.chat/api";
  const NODE_BASE_URL =
    import.meta.env.VITE_NODE_BASE_URL ||
    "http://localhost:6001/api/conversations";

  /* ======================================================
     🔹 FETCH CHATBOT ID ON MOUNT
  ====================================================== */
  useEffect(() => {
    const fetchChatbotId = async () => {
      try {
        const res = await axios.get(`${API_BASE_URL}/get-websites`);
        if (res.data.success && Array.isArray(res.data.data)) {
          const current = window.location.origin.toLowerCase();
          const match = res.data.data.find(
            (bot) =>
              bot.website_url?.toLowerCase()?.includes(current) &&
              bot.status === "active"
          );
          if (match) {
            setChatbotId(match.chatbot_id);
            localStorage.setItem("chatbot_id", match.chatbot_id);
          }
        }
      } catch (err) {
        console.error(" Failed to fetch chatbot ID:", err);
      }
    };
    fetchChatbotId();
  }, []);

  /* ======================================================
     🔹 SOCKET CONNECTION HANDLING
  ====================================================== */
  useEffect(() => {
    if (!chatbotId) return;

    const agentId = localStorage.getItem("agent_id") || "";
    socket.emit("agent_online", agentId);

    //  Full online customers list (real-time)
    const handleFullList = (payload) => {
      if (!payload?.online_customers) return;
      const filtered = payload.online_customers.filter(
        (c) => c.chatbot_id === chatbotId
      );
      setCustomers(
        filtered.map((c) => ({
          temp_user_id: c.temp_user_id,
          name: c.name,
          email: c.email,
          status: c.status,
        }))
      );
    };

    //  Single customer status change
    const handleStatus = (data) => {
      if (!data || data.chatbot_id !== chatbotId) return;
      setCustomers((prev) => {
        const existing = prev.find((c) => c.temp_user_id === data.temp_user_id);
        if (data.status === "online") {
          if (existing) {
            return prev.map((c) =>
              c.temp_user_id === data.temp_user_id
                ? { ...c, ...data, status: "online" }
                : c
            );
          } else {
            return [
              ...prev,
              {
                temp_user_id: data.temp_user_id,
                name: data.name,
                email: data.email,
                status: "online",
              },
            ];
          }
        } else if (data.status === "offline") {
          return prev.map((c) =>
            c.temp_user_id === data.temp_user_id
              ? { ...c, status: "offline" }
              : c
          );
        }
        return prev;
      });
    };

    //  Assignment updates from backend
    const handleAssignedUpdate = ({ temp_user_id, agent_id }) => {
      setCustomers((prev) =>
        prev.map((c) =>
          c.temp_user_id === temp_user_id ? { ...c, assigned_to: agent_id } : c
        )
      );
      loadAssignedPairs();
    };

    //  Event Listeners
    socket.on("online_customers_list", handleFullList);
    socket.on("customer_status_update", handleStatus);
    socket.on("customer_assigned_update", handleAssignedUpdate);
    socket.on("update_online_customers", handleFullList);
    socket.on("customer_online", handleStatus);
    socket.on("customer_offline", handleStatus);

    //  Refresh online customers list on reconnect
    socket.on("connect", () => {
      axios
        .get(`${NODE_BASE_URL}/api/conversations/${chatbotId}/online-customers`)
        .then((res) => {
          if (res.data.success && Array.isArray(res.data.data)) {
            setCustomers(
              res.data.data.map((c) => ({
                temp_user_id: c.temp_user_id,
                name: c.name,
                email: c.email,
                status: c.status,
              }))
            );
          }
        })
        .catch((err) => console.error("⚠️ Socket reconnect load error:", err));
    });

    return () => {
      socket.off("online_customers_list", handleFullList);
      socket.off("customer_status_update", handleStatus);
      socket.off("customer_assigned_update", handleAssignedUpdate);
      socket.off("update_online_customers", handleFullList);
      socket.off("customer_online", handleStatus);
      socket.off("customer_offline", handleStatus);
    };
  }, [chatbotId]);

  /* ======================================================
     🔹 INITIAL LOAD — API FETCH
  ====================================================== */
  useEffect(() => {
    if (!chatbotId) return;
    const loadOnline = async () => {
      try {
        const res = await axios.get(
          `${NODE_BASE_URL}/api/conversations/${chatbotId}/online-customers`
        );
        if (res.data.success && Array.isArray(res.data.data)) {
          setCustomers(
            res.data.data.map((c) => ({
              temp_user_id: c.temp_user_id,
              name: c.name,
              email: c.email,
              status: c.status,
            }))
          );
        }
      } catch (err) {
        console.error(" Failed to load customers:", err);
      }
    };
    loadOnline();
  }, [chatbotId]);

  /* ======================================================
     🔹 LOAD ASSIGNED PAIRS
  ====================================================== */
  const loadAssignedPairs = async () => {
    if (!chatbotId) return;
    try {
      const res = await axios.get(`${NODE_BASE_URL}/api/conversations/${chatbotId}/assigned-pairs`);
      if (res.data.success) setAssignedPairs(res.data.data);
    } catch (err) {
      console.error(" Failed to load assigned pairs:", err);
    }
  };

  useEffect(() => {
    loadAssignedPairs();
  }, [chatbotId]);

  /* ======================================================
     🔹 FETCH CONVERSATION ID
  ====================================================== */
  const fetchConversationId = async (tempUserId) => {
    try {
      const customer = customers.find((c) => c.temp_user_id === tempUserId) || {};
      const res = await axios.get(
        `${NODE_BASE_URL}/api/conversations/${chatbotId}/get-conversation`,
        {
          params: {
            temp_user_id: tempUserId,
            name: customer.name || undefined,
            email: customer.email || undefined,
          },
        }
      );
      return res.data.data?.id || null;
    } catch (err) {
      console.error(" Conversation ID fetch failed:", err);
      return null;
    }
  };

  /* ======================================================
     🔹 ASSIGN CUSTOMER TO AGENT
  ====================================================== */
  const handleAssign = async () => {
    if (!selectedAgent || !selectedCustomer)
      return alert("Please select both agent and customer!");

    const selectedAgentObj = agents.find((a) => a.name === selectedAgent);
    if (!selectedAgentObj) return alert("Invalid agent selected.");

    const token = getAuthToken();
    const headers = token ? { Authorization: `Bearer ${token}` } : {};

    setAssigning(true);
    try {
      const conversationId = await fetchConversationId(selectedCustomer);
      if (!conversationId) {
        alert("No active conversation found.");
        setAssigning(false);
        return;
      }

      const res = await axios.post(
        `${NODE_BASE_URL}/api/conversations/${chatbotId}/assign-agent`,
        {
          chatbot_id: chatbotId,
          conversation_id: conversationId,
          temp_user_id: selectedCustomer,
          agent_id: selectedAgentObj.id,
          agent_name: selectedAgentObj.name,
        },
        { headers }
      );

      if (res.data.success) {
        await loadAssignedPairs();
        socket.emit("assign_customer", {
          temp_user_id: selectedCustomer,
          agent_id: selectedAgentObj.id,
        });
        alert(` ${selectedCustomer} assigned to ${selectedAgentObj.name}`);
      } else {
        alert("Assignment failed.");
      }
    } catch (err) {
      console.error(" Assign failed:", err);
      alert("Assignment failed.");
    } finally {
      setAssigning(false);
    }
  };

  /* ======================================================
     🔹 DELETE ASSIGNED PAIR
  ====================================================== */
const handleDeleteAssigned = async (id) => {
  if (!window.confirm("Are you sure you want to delete this assignment?")) return;

  try {
    const res = await axios.delete(
      `${NODE_BASE_URL}/api/conversations/${chatbotId}/delete-assigned/${id}`
    );

    if (res.data.success) {
      alert("🗑️ Deleted successfully!");
      await loadAssignedPairs();
    } else {
      alert(res.data.message || "Failed to delete.");
    }
  } catch (err) {
    console.error(" Delete failed:", err.response?.data || err.message);
    alert("Failed to delete assignment.");
  }
};



  /* ======================================================
     🔹 UI
  ====================================================== */
  if (isLoading) return <div>Loading agents...</div>;
  if (isError) return <div>Error: {error.message}</div>;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-100 to-gray-200 p-6">
      <h1 className="text-3xl font-bold text-center mb-8 text-indigo-700">
        Assign Customers Dashboard
      </h1>

      <div className="grid md:grid-cols-3 gap-6">
        {/* 🧑‍💼 Agents */}
        <div className="bg-white p-5 rounded-2xl shadow-lg border">
          <h2 className="text-lg font-semibold mb-4 text-blue-600">Agents</h2>
          {agents.length === 0 ? (
            <p className="text-gray-500">No active agents.</p>
          ) : (
            <ul className="space-y-2">
              {agents.map((a) => (
                <li
                  key={a.id}
                  className="flex justify-between p-3 border rounded-xl hover:bg-blue-50 transition"
                >
                  <span className="font-medium">{a.name}</span>
                  <button
                    onClick={() =>
                      mutate({
                        agentId: a.id,
                        status: a.status === "active" ? "inactive" : "active",
                      })
                    }
                    className={`px-3 py-1 text-white rounded ${
                      a.status === "active" ? "bg-red-500" : "bg-green-500"
                    }`}
                  >
                    {a.status === "active" ? "Deactivate" : "Activate"}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* 👥 Customers */}
        <div className="bg-white p-5 rounded-2xl shadow-lg border">
          <h2 className="text-lg font-semibold mb-4 text-green-600">
            Customers
          </h2>
          <ul className="space-y-2">
            {customers.length === 0 ? (
              <li className="text-gray-500">No customers yet</li>
            ) : (
              customers.map((c) => (
                <li
                  key={c.temp_user_id}
                  className="flex justify-between items-center p-3 border rounded-xl transition"
                >
                  <div>
                    <p className="font-medium">{c.name || c.temp_user_id}</p>
                    {c.email && (
                      <small className="text-gray-500">{c.email}</small>
                    )}
                    {c.assigned_to && (
                      <div className="text-sm text-purple-600">
                        Assigned to: {c.assigned_to}
                      </div>
                    )}
                  </div>
                  <span
                    className={`font-semibold ${
                      c.status === "online"
                        ? "text-green-600"
                        : "text-gray-500 italic"
                    }`}
                  >
                    ● {c.status === "online" ? "Online" : "Offline"}
                  </span>
                </li>
              ))
            )}
          </ul>
        </div>

        {/* 🔧 Assign */}
        <div className="bg-white p-5 rounded-2xl shadow-lg border">
          <h2 className="text-lg font-semibold mb-4 text-purple-600">Assign</h2>
          <select
            value={selectedAgent}
            onChange={(e) => setSelectedAgent(e.target.value)}
            className="w-full mb-3 border rounded p-2"
          >
            <option value="">Select Agent</option>
            {agents.map((a) => (
              <option key={a.id} value={a.name}>
                {a.name}
              </option>
            ))}
          </select>

          <select
            value={selectedCustomer}
            onChange={(e) => setSelectedCustomer(e.target.value)}
            className="w-full mb-4 border rounded p-2"
          >
            <option value="">Select Customer</option>
            {customers
              .filter((c) => c.status?.toLowerCase() === "online")
              .map((c) => (
                <option key={c.temp_user_id} value={c.temp_user_id}>
                  {c.name || c.temp_user_id}
                </option>
              ))}
          </select>

          <button
            onClick={handleAssign}
            disabled={assigning || !chatbotId}
            className={`${
              assigning || !chatbotId
                ? "bg-gray-400 cursor-not-allowed"
                : "bg-purple-600 hover:bg-purple-700"
            } text-white py-2 px-4 w-full rounded-lg`}
          >
            {assigning
              ? "Assigning..."
              : !chatbotId
              ? "Loading chatbot..."
              : "Assign"}
          </button>
        </div>
      </div>

      {/* 🧾 Assigned Pairs */}
      <div className="mt-10 bg-white p-6 rounded-2xl shadow-lg border">
        <h3 className="text-xl font-semibold mb-4 text-gray-800">
          Assigned Customers
        </h3>
        {assignedPairs.length === 0 ? (
          <p className="text-gray-500">No assigned pairs yet.</p>
        ) : (
          <ul className="grid md:grid-cols-2 lg:grid-cols-3 gap-4 list-none p-0 m-0">
            {assignedPairs.map((pair, index) => {
              const pairId = pair.id || pair.conversation_id || index;
              return (
                <li
                  key={`${pair.chatbot_id}-${pairId}`}
                  className="flex justify-between items-center border p-3 rounded-xl bg-gray-50 hover:bg-gray-100 transition"
                >
                  <div>
                    <p className="font-semibold text-gray-800">
                      👤 Customer:{" "}
                      <span className="text-blue-600">
                        {pair.customer_name ||
                          pair.name ||
                          pair.temp_user_id ||
                          "Unknown"}
                      </span>
                    </p>
                    <p className="text-sm text-gray-600">
                      🧑‍💼 Agent:{" "}
                      <span className="text-purple-600">
                        {pair.agent_name || "Unassigned"}
                      </span>
                    </p>
                  </div>

                  <button
                    onClick={() => handleDeleteAssigned(pairId)}
                    className="px-3 py-1 bg-red-500 hover:bg-red-600 text-white rounded-lg shadow-sm"
                  >
                    Delete
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
};

export default AssignCustomers;

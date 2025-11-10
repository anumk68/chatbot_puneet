import { io } from "socket.io-client";

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || "http://localhost:6001";

const socket = io(SOCKET_URL, {
  transports: ["websocket"], // only WebSocket transport
  reconnection: true,
  reconnectionAttempts: 5,
  reconnectionDelay: 1000,
});

socket.on("connect", () => {
  console.log(" Connected to Socket Server:", socket.id);
});

socket.on("connect_error", (err) => {
  console.error(" Socket connection error:", err.message);
});

export default socket;

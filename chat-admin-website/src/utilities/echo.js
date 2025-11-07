import Echo from "laravel-echo";
import Pusher from "pusher-js";

window.Pusher = Pusher;

const echo = new Echo({
  broadcaster: "pusher",
  key: import.meta.env.VITE_PUSHER_KEY,
  cluster: import.meta.env.VITE_PUSHER_CLUSTER,

  //  Force TLS only if enabled in .env
  forceTLS: import.meta.env.VITE_PUSHER_APP_FORCE_TLS === "true",

  //  Handle both local websockets and Pusher remote servers
  wsHost:
    import.meta.env.VITE_PUSHER_HOST ||
    `ws-${import.meta.env.VITE_PUSHER_CLUSTER}.pusher.com`,
  wsPort: import.meta.env.VITE_PUSHER_PORT || 6001,
  wssPort: import.meta.env.VITE_PUSHER_PORT || 443,

  enabledTransports: ["ws", "wss"],
  disableStats: true,

  //  VERY IMPORTANT for presence channels
  authEndpoint: "https://digirush.chat/broadcasting/auth",
  auth: {
    headers: {
      Authorization: `Bearer ${localStorage.getItem("user")
        ? JSON.parse(localStorage.getItem("user")).token
        : ""}`,
    },
  },
});

export default echo;

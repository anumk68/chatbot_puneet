// import { useEffect } from "react";
// import { useDispatch } from "react-redux";
// import { setFormStatus } from "../redux/form/actions";
// import WebSocketService from "./useWebSocket";

// const useChatStatusWebSocket = () => {
//   const dispatch = useDispatch();

//   useEffect(() => {
//     WebSocketService.connect("ws://your-websocket-server-url"); // Replace with your WS URL

//     const cleanup = WebSocketService.subscribe((data) => {
//       console.log("[WS] Received:", data);
//       dispatch(setFormStatus(data.status));
//     });

//     return () => {
//       cleanup();
//       WebSocketService.disconnect();
//     };
//   }, [dispatch]);
// };

// export default useChatStatusWebSocket;

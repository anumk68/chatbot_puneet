import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { resolve } from "path";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    outDir: "dist",
    rollupOptions: {
      input: {
        main: resolve(__dirname, "index.html"),       // 👈 admin panel entry
        chatbot: resolve(__dirname, "public/chatbot.html"), // 👈 chatbot widget entry
      },
    },
  },
  server: {
    proxy: {
      "/socket.io": {
        target: "https://digirush.chat", // your backend or Node.js socket server
        changeOrigin: true,
        ws: true, // enable WebSocket proxy
      },
    },
  },
});

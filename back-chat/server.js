import dotenv from "dotenv";
dotenv.config(); // Load before anything!

import express from "express";
import cors from "cors";
import authRoutes from "./routes/authRoutes.js";
import "./config/db.js";
import formRoutes from "./routes/formRoutes.js";
// import chatBoxColorRoutes from "./routes/chatBoxColor.js";
import prechatRoutes from "./routes/preChatFormRoutes.js";
import customerMessageRoutes from "./routes/customerMessageRoutes.js";


const app = express();
app.use(
  cors({
    origin: "http://localhost:5173", // aapka React dev server
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    credentials: true,
  })
);
app.use(express.json());

app.use("/auth/api", formRoutes);

app.use("/api/auth", authRoutes);
app.use("/api", prechatRoutes);

app.use("", customerMessageRoutes);




// app.use("/api", chatBoxColorRoutes);

app.listen(process.env.PORT, () =>
  console.log(` Server running at http://localhost:${process.env.PORT}`)
);

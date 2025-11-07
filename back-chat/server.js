import dotenv from "dotenv";
dotenv.config(); // Load before anything!

import express from "express";
import cors from "cors";
import authRoutes from "./routes/authRoutes.js";
import mysql from "mysql2/promise";
import "./config/db.js";

const app = express();
app.use(cors());
app.use(express.json());

app.use("/api/auth", authRoutes);

app.listen(process.env.PORT, () =>
  console.log(` Server running at http://localhost:${process.env.PORT}`)
);

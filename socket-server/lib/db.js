// lib/db.js
import mysql from "mysql2/promise";

<<<<<<< HEAD
export let db = null; //  named export
=======
export let db = null; // ✅ named export
>>>>>>> 329ce0e6b3e75704cf34199b59365749b974fc93

export const initDB = async (config = {}) => {
  if (db) return db;

  const {
    host = process.env.DB_HOST || "127.0.0.1",
    user = process.env.DB_USER || "root",
    password = process.env.DB_PASSWORD || "",
    database = process.env.DB_NAME || "chatdb",
  } = config;

  db = await mysql.createConnection({ host, user, password, database });
<<<<<<< HEAD
  console.log(" MySQL Connected");
=======
  console.log("✅ MySQL Connected");
>>>>>>> 329ce0e6b3e75704cf34199b59365749b974fc93

  // ------------------ TABLES ------------------
  await db.execute(`
    CREATE TABLE IF NOT EXISTS users (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(255),
      email VARCHAR(255) UNIQUE,
      password VARCHAR(255),
      role ENUM('owner','agent') DEFAULT 'agent',
      status ENUM('online','offline') DEFAULT 'offline',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

  await db.execute(`
    CREATE TABLE IF NOT EXISTS online_customers (
      id INT AUTO_INCREMENT PRIMARY KEY,
      chatbot_id VARCHAR(255) NOT NULL,
      temp_user_id VARCHAR(255) NOT NULL,
      name VARCHAR(255),
      email VARCHAR(255),
      status ENUM('online','offline') DEFAULT 'offline',
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      UNIQUE KEY unique_customer (chatbot_id, temp_user_id)
    )
  `);

  await db.execute(`
    CREATE TABLE IF NOT EXISTS conversations (
      id INT AUTO_INCREMENT PRIMARY KEY,
      chatbot_id VARCHAR(255) NOT NULL,
      user_one VARCHAR(255),
      user_two VARCHAR(255),
      temp_user_id VARCHAR(255) NOT NULL,
      assigned_agent_id INT NULL,
      customer_status ENUM('online','offline') DEFAULT 'offline',
      last_activity TIMESTAMP NULL,
      still_connected_message_sent TINYINT DEFAULT 0,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      INDEX (temp_user_id)
    )
  `);

<<<<<<< HEAD
  console.log(" Tables ready");
=======
  console.log("✅ Tables ready");
>>>>>>> 329ce0e6b3e75704cf34199b59365749b974fc93
  return db;
};

export const getDB = () => {
  if (!db) throw new Error("DB not initialized. Call initDB() first.");
  return db;
};

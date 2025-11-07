import mysql from "mysql2/promise";
import dotenv from "dotenv";

dotenv.config(); 

let db;

try {
  db = await mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
  });

  await db.query("SELECT 1");
  console.log(" MySQL Connected Successfully!");
} catch (error) {
  console.error(" MySQL Connection Failed:", error);
}

export default db;

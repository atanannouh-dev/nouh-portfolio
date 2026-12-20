
const mysql = require("mysql2/promise");

require("dotenv").config();

const required = [
  "DB_HOST",
  "DB_USER",
  "DB_NAME",
  "JWT_SECRET",
];

const missing = required.filter((name) => !process.env[name]);

if (missing.length > 0) {
  throw new Error(
    `Missing environment variables: ${missing.join(", ")}. Copy .env.example to .env and configure it.`
  );
}

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME,

  // SSL required by Enzonic
  ssl: {},

  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,

  charset: "utf8mb4",
  dateStrings: true,
});

// Test database connection
pool
  .query("SELECT 1")
  .then(() => {
    console.log("MySQL database connected successfully.");
  })
  .catch((error) => {
    console.error("MySQL database connection failed:", error.message);
  });

module.exports = pool;


const mysql = require("mysql2/promise");

require("dotenv").config();

const required = ["JWT_SECRET"];
if (!process.env.DATABASE_URL) {
  required.push("DB_HOST", "DB_USER", "DB_NAME");
}

const missing = required.filter((name) => !process.env[name]);

if (missing.length > 0) {
  throw new Error(
    `Missing environment variables: ${missing.join(", ")}. Configure them in the hosting environment.`
  );
}

function getDatabaseConfig() {
  if (!process.env.DATABASE_URL) {
    return {
      host: process.env.DB_HOST,
      port: Number(process.env.DB_PORT || 3306),
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD || "",
      database: process.env.DB_NAME,
    };
  }

  let url;
  try {
    url = new URL(process.env.DATABASE_URL);
  } catch {
    throw new Error("DATABASE_URL must be a valid MySQL connection URL.");
  }

  if (url.protocol !== "mysql:" || !url.hostname || !url.username || !url.pathname.slice(1)) {
    throw new Error("DATABASE_URL must include a MySQL host, username, and database name.");
  }

  return {
    host: url.hostname,
    port: Number(url.port || 3306),
    user: decodeURIComponent(url.username),
    password: decodeURIComponent(url.password),
    database: decodeURIComponent(url.pathname.slice(1)),
  };
}

const pool = mysql.createPool({
  ...getDatabaseConfig(),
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

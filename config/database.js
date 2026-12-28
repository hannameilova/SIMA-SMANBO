const mysql = require("mysql2/promise");
require("dotenv").config();

function buildPoolConfig() {
  const candidates = [
    process.env.MYSQL_PUBLIC_URL,
    process.env.DATABASE_URL,
    process.env.MYSQL_URL,
  ].filter(Boolean);

  const connectionUrl =
    candidates.find((u) => !u.includes(".railway.internal")) || candidates[0];

  const baseOptions = {
    waitForConnections: true,
    connectionLimit: Number(process.env.DB_POOL_LIMIT) || 5,
    queueLimit: 0,
    connectTimeout: 10000,
    enableKeepAlive: true,
  };

  if (connectionUrl) {
    try {
      const parsed = new URL(connectionUrl);
      return {
        ...baseOptions,
        host: parsed.hostname,
        port: Number(parsed.port) || 3306,
        user: decodeURIComponent(parsed.username),
        password: decodeURIComponent(parsed.password),
        database: parsed.pathname.replace(/^\//, ""),
      };
    } catch (error) {
      console.error("Format DATABASE_URL tidak valid:", error.message);
    }
  }

  return {
    ...baseOptions,
    host: process.env.DB_HOST || process.env.MYSQLHOST,
    user: process.env.DB_USER || process.env.MYSQLUSER,
    password: process.env.DB_PASSWORD ?? process.env.MYSQLPASSWORD,
    database: process.env.DB_NAME || process.env.MYSQLDATABASE,
    port: Number(process.env.DB_PORT || process.env.MYSQLPORT) || 3306,
  };
}

const db = mysql.createPool(buildPoolConfig());

module.exports = db;
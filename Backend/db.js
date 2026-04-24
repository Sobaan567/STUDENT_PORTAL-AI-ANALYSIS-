const sql = require("mssql");

const config = {
  user:     "sa",
  password: "Admin123!",
  server:   "SOBAAN",
  database: "student_portal",
  options: {
    instanceName:           "SQLEXPRESS01",
    trustServerCertificate: true,
    enableArithAbort:       true,
    encrypt:                false,
  },
  pool: {
    max:               10,
    min:               0,
    idleTimeoutMillis: 30000,
  },
};

let pool;

async function getPool() {
  if (!pool) {
    try {
      pool = await sql.connect(config);
      console.log("✅ SQL Server connected successfully");
    } catch (err) {
      console.error("❌ Connection FAILED:", err.message);
      pool = null;
      throw err;
    }
  }
  return pool;
}

module.exports = { getPool, sql };
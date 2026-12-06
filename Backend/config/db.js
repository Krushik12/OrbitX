 import "dotenv/config";
import { createPool } from "mysql2/promise";

const pool = createPool({
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD || "",
    port: Number(process.env.DB_PORT) || 3306,
    host: process.env.DB_HOST,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 10
});

export { pool, pool as sqlConnectionPool, pool as db };
export default pool;

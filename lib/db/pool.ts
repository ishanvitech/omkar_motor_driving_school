import 'server-only'
import mysql, { type Pool } from 'mysql2/promise'

// One shared connection pool. In dev, hot reloads re-evaluate this module, so the pool
// is cached on globalThis to avoid opening a new set of connections on every edit.
// Restart `npm run dev` after changing the DB_* settings in .env.local.
const globalForDb = globalThis as unknown as { mysqlPool?: Pool }

function createPool() {
  return mysql.createPool({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT ?? 3306),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    connectionLimit: 10,
    connectTimeout: 10_000,
    // DATE columns come back as 'YYYY-MM-DD' strings instead of JS Dates shifted by timezone
    dateStrings: true,
    // BIGINT ids (e.g. BranchID) come back as numbers; they are far below 2^53
    supportBigNumbers: true,
    bigNumberStrings: false,
  })
}

export const pool = globalForDb.mysqlPool ?? createPool()

if (process.env.NODE_ENV !== 'production') globalForDb.mysqlPool = pool

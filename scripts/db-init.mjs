// Creates the database (if missing) and applies db/schema.sql.
// Run with `npm run db:init`, which loads the DB_* settings from .env.local.
import { readFile } from 'node:fs/promises'
import mysql from 'mysql2/promise'

const { DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME } = process.env

if (!DB_NAME) {
  console.error('DB_NAME is not set. Add the DB_* settings to .env.local first.')
  process.exit(1)
}

const connection = await mysql.createConnection({
  host: DB_HOST,
  port: Number(DB_PORT ?? 3306),
  user: DB_USER,
  password: DB_PASSWORD,
  multipleStatements: true,
})

try {
  await connection.query(
    `CREATE DATABASE IF NOT EXISTS \`${DB_NAME}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`,
  )
  await connection.query(`USE \`${DB_NAME}\``)
  await connection.query(await readFile(new URL('../db/schema.sql', import.meta.url), 'utf8'))
  console.log(`Schema applied to database "${DB_NAME}".`)
} finally {
  await connection.end()
}

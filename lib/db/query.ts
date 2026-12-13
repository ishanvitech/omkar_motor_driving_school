import 'server-only'
import type { PoolConnection, ResultSetHeader, RowDataPacket } from 'mysql2/promise'
import { isRetryableDbError } from './errors'
import { pool } from './pool'

/** Either the shared pool or a connection inside a transaction; repositories accept both */
export type Db = typeof pool | PoolConnection

export type SqlParams = (string | number | boolean | null)[]

/** Runs a SELECT and returns its rows */
export async function query<T>(sql: string, params: SqlParams = [], db: Db = pool) {
  const [rows] = await db.execute<RowDataPacket[]>(sql, params)
  return rows as T[]
}

/** Runs a SELECT and returns the first row, or null */
export async function queryOne<T>(sql: string, params: SqlParams = [], db: Db = pool) {
  const [row] = await query<T>(sql, params, db)
  return row ?? null
}

/** Runs an INSERT/UPDATE/DELETE and returns the result header (insertId, affectedRows) */
export async function execute(sql: string, params: SqlParams = [], db: Db = pool) {
  const [result] = await db.execute<ResultSetHeader>(sql, params)
  return result
}

const MAX_TRANSACTION_ATTEMPTS = 3

/**
 * Runs `work` on one connection inside a transaction: commits if it returns, rolls back if it throws.
 * Deadlocks and lock timeouts are retried, since MySQL expects the client to re-run those.
 */
export async function transaction<T>(work: (db: PoolConnection) => Promise<T>): Promise<T> {
  for (let attempt = 1; ; attempt++) {
    const connection = await pool.getConnection()
    try {
      await connection.beginTransaction()
      const result = await work(connection)
      await connection.commit()
      return result
    } catch (error) {
      await connection.rollback().catch(() => {})
      if (attempt < MAX_TRANSACTION_ATTEMPTS && isRetryableDbError(error)) continue
      throw error
    } finally {
      connection.release()
    }
  }
}

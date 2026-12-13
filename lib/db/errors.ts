// Groups raw MySQL / driver error codes into the few cases the app reacts to differently.

export type DbErrorKind =
  /** Unique key violation */
  | 'duplicate'
  /** Database server unreachable, wrong credentials or wrong database name */
  | 'unavailable'
  /** Deadlock or lock wait timeout — safe to retry */
  | 'busy'
  /** Table or column missing: the code and the database schema are out of step */
  | 'schema'
  /** Any other MySQL error */
  | 'other'

const CODES: Record<string, DbErrorKind> = {
  ER_DUP_ENTRY: 'duplicate',

  ECONNREFUSED: 'unavailable',
  ECONNRESET: 'unavailable',
  ETIMEDOUT: 'unavailable',
  ENOTFOUND: 'unavailable',
  EHOSTUNREACH: 'unavailable',
  PROTOCOL_CONNECTION_LOST: 'unavailable',
  ER_ACCESS_DENIED_ERROR: 'unavailable',
  ER_BAD_DB_ERROR: 'unavailable',
  ER_CON_COUNT_ERROR: 'unavailable',

  ER_LOCK_DEADLOCK: 'busy',
  ER_LOCK_WAIT_TIMEOUT: 'busy',

  ER_NO_SUCH_TABLE: 'schema',
  ER_BAD_FIELD_ERROR: 'schema',
}

/** The error's kind, or null when it did not come from MySQL or the driver */
export function classifyDbError(error: unknown): DbErrorKind | null {
  const code = (error as { code?: unknown } | null)?.code
  if (typeof code !== 'string') return null
  return CODES[code] ?? (code.startsWith('ER_') ? 'other' : null)
}

export const isRetryableDbError = (error: unknown) => classifyDbError(error) === 'busy'

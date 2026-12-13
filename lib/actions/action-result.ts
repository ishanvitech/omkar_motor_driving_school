// The one response shape every Server Action returns, so every form handles results the same way.
// Safe to import from client components (types and plain helpers only).

export type ActionErrorCode =
  /** Input failed validation; see fieldErrors */
  | 'VALIDATION'
  /** No valid admin session */
  | 'UNAUTHORIZED'
  /** Login with a wrong email or password */
  | 'INVALID_CREDENTIALS'
  /** A record the action depends on does not exist */
  | 'NOT_FOUND'
  /** The change clashes with existing data, e.g. a duplicate name */
  | 'CONFLICT'
  /** The database cannot be reached */
  | 'DB_UNAVAILABLE'
  /** The database was busy (locks) even after retrying */
  | 'SERVER_BUSY'
  /** The request never reached the server (client side only) */
  | 'NETWORK'
  /** Anything unexpected; details are in the server log */
  | 'SERVER_ERROR'

/** Field name → message, merged into the form's own errors */
export type FieldErrors = Record<string, string>

export interface ActionSuccess<T> {
  success: true
  message: string
  data: T
}

export interface ActionFailure {
  success: false
  code: ActionErrorCode
  message: string
  fieldErrors?: FieldErrors
}

export type ActionResult<T = null> = ActionSuccess<T> | ActionFailure

export function actionSuccess<T>(message: string, data: T): ActionSuccess<T>
export function actionSuccess(message: string): ActionSuccess<null>
export function actionSuccess<T>(message: string, data: T | null = null) {
  return { success: true, message, data }
}

export function actionFailure(
  code: ActionErrorCode,
  message: string,
  fieldErrors?: FieldErrors,
): ActionFailure {
  return fieldErrors ? { success: false, code, message, fieldErrors } : { success: false, code, message }
}

/** User-facing messages shared by every action */
export const MESSAGES = {
  validation: 'Please correct the highlighted fields and try again.',
  invalidRequest: 'The request was invalid. Please reload the page and try again.',
  unauthorized: 'Your session has expired. Please log in again.',
  dbUnavailable: 'Unable to connect to the database. Please try again in a few minutes.',
  serverBusy: 'The server is busy right now. Please try again.',
  schema: 'The database is not set up for this feature yet. Please contact the administrator.',
  network: 'Could not reach the server. Check your internet connection and try again.',
  serverError: 'Something went wrong on our side. Please try again.',
} as const

/**
 * Calls a Server Action from the browser and never throws: if the request itself fails
 * (offline, server restarting), it resolves to a NETWORK failure instead.
 */
export async function callAction<T>(action: () => Promise<ActionResult<T>>): Promise<ActionResult<T>> {
  try {
    return await action()
  } catch {
    return actionFailure('NETWORK', MESSAGES.network)
  }
}

import 'server-only'
import * as yup from 'yup'
import { getAdminSession, startAdminSession } from '@/lib/auth/session'
import { classifyDbError } from '@/lib/db/errors'
import {
  actionFailure,
  MESSAGES,
  type ActionFailure,
  type ActionResult,
  type FieldErrors,
} from './action-result'
import { AppError } from './app-error'

interface RunActionOptions<S extends yup.AnyObjectSchema> {
  /** Name used in server logs, e.g. 'branch.create' */
  name: string
  /** Validates and cleans (trims) the raw input before the handler sees it */
  schema: S
  /** Whether a logged-in admin is required. Defaults to true. */
  requireAuth?: boolean
}

/**
 * The common pipeline for every Server Action:
 *   1. check the admin session (actions are reachable by direct POST, not only from our forms)
 *   2. validate the input with the same Yup schema the form uses
 *   3. run the handler
 *   4. turn any error into a safe, user-facing ActionFailure
 */
export async function runAction<S extends yup.AnyObjectSchema, T>(
  input: unknown,
  { name, schema, requireAuth = true }: RunActionOptions<S>,
  handler: (values: yup.InferType<S>) => Promise<ActionResult<T>>,
): Promise<ActionResult<T>> {
  try {
    if (requireAuth) {
      const session = await getAdminSession()
      if (!session) return actionFailure('UNAUTHORIZED', MESSAGES.unauthorized)
      // Every action counts as activity: renew the session for another SESSION_IDLE_MINUTES
      await startAdminSession(session.userId)
    }

    let values: yup.InferType<S>
    try {
      values = await schema.validate(input, { abortEarly: false, stripUnknown: true })
    } catch (error) {
      if (error instanceof yup.ValidationError) {
        const fieldErrors = toFieldErrors(error)
        // No field to point at means the request itself was malformed (not sent by our forms)
        return Object.keys(fieldErrors).length
          ? actionFailure('VALIDATION', MESSAGES.validation, fieldErrors)
          : actionFailure('VALIDATION', MESSAGES.invalidRequest)
      }
      throw error
    }

    return await handler(values)
  } catch (error) {
    return toFailure(error, name)
  }
}

function toFieldErrors(error: yup.ValidationError): FieldErrors {
  const fieldErrors: FieldErrors = {}
  for (const issue of error.inner.length ? error.inner : [error]) {
    if (issue.path && !fieldErrors[issue.path]) fieldErrors[issue.path] = issue.message
  }
  return fieldErrors
}

function toFailure(error: unknown, name: string): ActionFailure {
  if (error instanceof AppError) return actionFailure(error.code, error.message, error.fieldErrors)

  // Unexpected: log the details for us, show the user only a generic message
  console.error(`[action:${name}]`, error)

  switch (classifyDbError(error)) {
    case 'unavailable':
      return actionFailure('DB_UNAVAILABLE', MESSAGES.dbUnavailable)
    case 'busy':
      return actionFailure('SERVER_BUSY', MESSAGES.serverBusy)
    case 'schema':
      return actionFailure('SERVER_ERROR', MESSAGES.schema)
    default:
      return actionFailure('SERVER_ERROR', MESSAGES.serverError)
  }
}

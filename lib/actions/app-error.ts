import type { ActionErrorCode, FieldErrors } from './action-result'

/**
 * An expected failure with a message that is safe to show the user, e.g. a duplicate name.
 * Services throw it; runAction turns it into an ActionFailure.
 * Anything that is not an AppError is treated as unexpected and only logged.
 */
export class AppError extends Error {
  constructor(
    readonly code: ActionErrorCode,
    message: string,
    readonly fieldErrors?: FieldErrors,
  ) {
    super(message)
    this.name = 'AppError'
  }
}

export const conflictError = (message: string, fieldErrors?: FieldErrors) =>
  new AppError('CONFLICT', message, fieldErrors)

export const notFoundError = (message: string) => new AppError('NOT_FOUND', message)

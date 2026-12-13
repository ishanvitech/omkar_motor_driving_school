import { createHmac, timingSafeEqual } from 'node:crypto'
import { cookies } from 'next/headers'
import { SESSION_IDLE_MS } from './session-config'

// Session for the admin panel (a usermaster user), kept in a signed, httpOnly cookie: `<base64url payload>.<HMAC signature>`.
// Signing with SESSION_SECRET means the browser can hold the cookie but cannot forge or edit it.
// Used by proxy.ts (to redirect) and by the Server Actions (to authorize each call).
// Sliding expiry: the session lasts SESSION_IDLE_MINUTES and is renewed on every page visit and action,
// so it only runs out after that long without activity.

export const SESSION_COOKIE = 'omkar_admin_session'

export interface AdminSession {
  /** usermaster.UserID of the signed-in user */
  userId: number
  /** Expiry as a Unix timestamp in milliseconds */
  expiresAt: number
}

function secret() {
  const value = process.env.SESSION_SECRET
  if (!value || value.length < 32) {
    throw new Error('SESSION_SECRET must be set in .env.local (at least 32 characters).')
  }
  return value
}

const sign = (payload: string) => createHmac('sha256', secret()).update(payload).digest('base64url')

export function createSessionToken(userId: number) {
  const session: AdminSession = { userId, expiresAt: Date.now() + SESSION_IDLE_MS }
  const payload = Buffer.from(JSON.stringify(session)).toString('base64url')
  return { token: `${payload}.${sign(payload)}`, expires: new Date(session.expiresAt) }
}

/** Returns the session when the token is genuine and not expired, otherwise null */
export function verifySessionToken(token: string | undefined): AdminSession | null {
  if (!token) return null
  const [payload, signature] = token.split('.')
  if (!payload || !signature) return null

  const expected = Buffer.from(sign(payload))
  const actual = Buffer.from(signature)
  if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) return null

  try {
    const session = JSON.parse(Buffer.from(payload, 'base64url').toString()) as AdminSession
    return Number.isInteger(session.userId) && session.expiresAt > Date.now() ? session : null
  } catch {
    return null
  }
}

/** The logged-in admin for the current request, or null */
export async function getAdminSession() {
  return verifySessionToken((await cookies()).get(SESSION_COOKIE)?.value)
}

/** Cookie settings for a freshly created session token */
export function sessionCookieOptions(expires: Date) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax' as const,
    path: '/',
    expires,
  }
}

/** Starts a new session, or renews the current one for another SESSION_IDLE_MINUTES */
export async function startAdminSession(userId: number) {
  const { token, expires } = createSessionToken(userId)
  ;(await cookies()).set(SESSION_COOKIE, token, sessionCookieOptions(expires))
}

export async function endAdminSession() {
  ;(await cookies()).delete(SESSION_COOKIE)
}

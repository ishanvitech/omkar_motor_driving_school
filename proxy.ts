import { NextResponse, type NextRequest } from 'next/server'
import { createSessionToken, SESSION_COOKIE, sessionCookieOptions, verifySessionToken } from '@/lib/auth/session'

const LOGIN_PATH = '/admin/login'

// Optimistic check from the session cookie only (no database call): keeps logged-out visitors
// out of the admin pages and sends logged-in admins past the login page.
export default function proxy(request: NextRequest) {
  // Server Action calls pass straight through: runAction checks the session itself and answers
  // with a proper "session expired" result, which a redirect here would turn into a broken response.
  if (request.method === 'POST' && request.headers.has('next-action')) return NextResponse.next()

  const { pathname } = request.nextUrl
  const session = verifySessionToken(request.cookies.get(SESSION_COOKIE)?.value)
  const isLogin = pathname === LOGIN_PATH

  if (!session && !isLogin) {
    return NextResponse.redirect(new URL(LOGIN_PATH, request.nextUrl))
  }
  if (session && (isLogin || pathname === '/admin')) {
    return NextResponse.redirect(new URL('/admin/dashboard', request.nextUrl))
  }

  const response = NextResponse.next()
  // Visiting a page counts as activity: renew the session. Link prefetches are not the user's doing, so skip them.
  if (session && !request.headers.has('next-router-prefetch')) {
    const { token, expires } = createSessionToken(session.userId)
    response.cookies.set(SESSION_COOKIE, token, sessionCookieOptions(expires))
  }
  return response
}

export const config = {
  matcher: ['/admin', '/admin/:path*'],
}

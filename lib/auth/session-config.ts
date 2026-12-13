// Shared by the server (session cookie) and the browser (idle timer in app/admin/layout.tsx)

/** The admin is logged out after this many minutes without any activity */
export const SESSION_IDLE_MINUTES = 30
export const SESSION_IDLE_MS = SESSION_IDLE_MINUTES * 60 * 1000

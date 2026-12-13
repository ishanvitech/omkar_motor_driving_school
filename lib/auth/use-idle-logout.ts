'use client'

import { useEffect, useRef } from 'react'
import { callAction } from '@/lib/actions/action-result'
import { refreshSession } from '@/features/auth/auth.actions'
import { SESSION_IDLE_MS } from './session-config'

// Last activity time, shared by every open admin tab: an idle tab must not log out a tab that is in use
const LAST_ACTIVITY_KEY = 'omkar_admin_last_activity'
const ACTIVITY_EVENTS = ['mousedown', 'mousemove', 'keydown', 'scroll', 'touchstart', 'wheel'] as const
/** mousemove/scroll fire constantly; record activity at most this often */
const RECORD_EVERY_MS = 5_000
/** While the user is active, renew the server session at most this often (e.g. typing in a long form) */
const REFRESH_EVERY_MS = 60_000
const CHECK_EVERY_MS = 15_000

/**
 * Calls onTimeout after SESSION_IDLE_MINUTES without mouse, keyboard, touch or scroll activity in any admin tab.
 * Also calls it if the server says the session has already ended.
 */
export function useIdleLogout(enabled: boolean, onTimeout: () => void) {
  const onTimeoutRef = useRef(onTimeout)
  useEffect(() => {
    onTimeoutRef.current = onTimeout
  })

  useEffect(() => {
    if (!enabled) return

    let lastRecorded = 0
    // The page was just loaded or navigated to, which already renewed the session (proxy.ts)
    let lastRefresh = Date.now()
    let timedOut = false

    const timeout = () => {
      if (timedOut) return
      timedOut = true
      onTimeoutRef.current()
    }

    const recordActivity = () => {
      const now = Date.now()
      if (now - lastRecorded < RECORD_EVERY_MS) return
      lastRecorded = now
      localStorage.setItem(LAST_ACTIVITY_KEY, String(now))

      if (now - lastRefresh >= REFRESH_EVERY_MS) {
        lastRefresh = now
        void callAction(() => refreshSession()).then((result) => {
          if (!result.success && result.code === 'UNAUTHORIZED') timeout()
        })
      }
    }

    const checkIdle = () => {
      const lastActivity = Number(localStorage.getItem(LAST_ACTIVITY_KEY)) || 0
      if (Date.now() - lastActivity >= SESSION_IDLE_MS) timeout()
    }

    recordActivity()
    // capture: scroll does not bubble, and the admin pages scroll inside <main>, not the window
    ACTIVITY_EVENTS.forEach((e) => window.addEventListener(e, recordActivity, { capture: true, passive: true }))
    const interval = window.setInterval(checkIdle, CHECK_EVERY_MS)

    return () => {
      ACTIVITY_EVENTS.forEach((e) => window.removeEventListener(e, recordActivity, { capture: true }))
      window.clearInterval(interval)
    }
  }, [enabled])
}

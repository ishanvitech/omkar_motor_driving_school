'use server'

import * as yup from 'yup'
import { actionSuccess, type ActionResult } from '@/lib/actions/action-result'
import { runAction } from '@/lib/actions/run-action'
import { endAdminSession, startAdminSession } from '@/lib/auth/session'
import { loginSchema } from './login.schema'
import { authenticateUser } from './auth.service'

export async function login(input: unknown): Promise<ActionResult> {
  return runAction(
    input,
    { name: 'auth.login', schema: loginSchema, requireAuth: false },
    async ({ userName, password }) => {
      const userId = await authenticateUser(userName, password)
      await startAdminSession(userId)
      return actionSuccess('Signed in successfully.')
    },
  )
}

/** Called by the admin layout's idle timer while the user is active; runAction renews the session */
export async function refreshSession(): Promise<ActionResult> {
  return runAction({}, { name: 'auth.refresh', schema: yup.object({}) }, async () => actionSuccess(''))
}

export async function logout(): Promise<ActionResult> {
  await endAdminSession()
  return actionSuccess('Signed out.')
}

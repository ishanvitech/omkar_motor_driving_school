'use server'

import { actionFailure, actionSuccess, MESSAGES, type ActionResult } from '@/lib/actions/action-result'
import { runAction } from '@/lib/actions/run-action'
import { getAdminSession } from '@/lib/auth/session'
import { saveReceivedCashSchema } from './received-cash.schema'
import { createReceivedCash } from './received-cash.service'
import type { ReceivedCash } from './received-cash.types'

// Server Action for the Received Cash page

const rupees = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' })

/** Saves cash received from a party, for the signed-in user's branch */
export async function saveReceivedCash(input: unknown): Promise<ActionResult<ReceivedCash>> {
  return runAction(input, { name: 'receivedCash.create', schema: saveReceivedCashSchema }, async (values) => {
    const session = await getAdminSession()
    if (!session) return actionFailure('UNAUTHORIZED', MESSAGES.unauthorized)
    const cash = await createReceivedCash(values, session.userId)
    return actionSuccess(
      `${rupees.format(cash.amount)} received from "${cash.receivedFrom}" saved with inward ID ${cash.inwardId}.`,
      cash,
    )
  })
}

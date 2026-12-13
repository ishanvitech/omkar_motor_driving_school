'use server'

import { actionFailure, actionSuccess, MESSAGES, type ActionResult } from '@/lib/actions/action-result'
import { runAction } from '@/lib/actions/run-action'
import { getAdminSession } from '@/lib/auth/session'
import { createStudentReceiptSchema, studentAccountSchema } from './student-receipt.schema'
import { createStudentReceipt, getStudentAccount } from './student-receipt.service'
import type { StudentAccount } from './student-receipt.types'

// Server Actions for the Receipt From Student page

const fullName = (account: StudentAccount) =>
  [account.firstName, account.middleName, account.lastName].filter(Boolean).join(' ')

/** Fills the form after an inward ID is typed */
export async function loadStudentAccount(input: unknown): Promise<ActionResult<StudentAccount>> {
  return runAction(input, { name: 'studentReceipt.load', schema: studentAccountSchema }, async ({ inwardId }) => {
    const account = await getStudentAccount(inwardId)
    const message =
      account.balanceAmount > 0
        ? `${fullName(account)}: balance ${account.balanceAmount}.`
        : `${fullName(account)}: fees are fully paid.`
    return actionSuccess(message, account)
  })
}

/** Saves a receipt; the signed-in user is recorded as the one who received the money */
export async function saveStudentReceipt(input: unknown): Promise<ActionResult<StudentAccount>> {
  return runAction(input, { name: 'studentReceipt.create', schema: createStudentReceiptSchema }, async (values) => {
    const session = await getAdminSession()
    if (!session) return actionFailure('UNAUTHORIZED', MESSAGES.unauthorized)
    const account = await createStudentReceipt(values, session.userId)
    return actionSuccess(
      `Receipt of ${values.paidAmount} saved for ${fullName(account)}. Balance now ${account.balanceAmount}.`,
      account,
    )
  })
}

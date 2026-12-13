'use server'

import { actionFailure, actionSuccess, MESSAGES, type ActionResult } from '@/lib/actions/action-result'
import { runAction } from '@/lib/actions/run-action'
import { getAdminSession } from '@/lib/auth/session'
import { saveSchoolExpenseSchema } from './school-expense.schema'
import { createSchoolExpense } from './school-expense.service'
import type { SchoolExpense } from './school-expense.types'

// Server Action for the School Expenses page

const rupees = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' })

/** Saves an expense for the signed-in user's branch */
export async function saveSchoolExpense(input: unknown): Promise<ActionResult<SchoolExpense>> {
  return runAction(input, { name: 'schoolExpense.create', schema: saveSchoolExpenseSchema }, async (values) => {
    const session = await getAdminSession()
    if (!session) return actionFailure('UNAUTHORIZED', MESSAGES.unauthorized)
    const expense = await createSchoolExpense(values, session.userId)
    return actionSuccess(`Expense "${expense.expenseType}" of ${rupees.format(expense.amount)} saved.`, expense)
  })
}

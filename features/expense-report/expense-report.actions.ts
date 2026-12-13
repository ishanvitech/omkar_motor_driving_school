'use server'

import { actionFailure, actionSuccess, MESSAGES, type ActionResult } from '@/lib/actions/action-result'
import { runAction } from '@/lib/actions/run-action'
import { getAdminSession } from '@/lib/auth/session'
import { branchReportRangeSchema, reportRangeSchema } from '@/features/report/report.schema'
import { userBranchId } from '@/features/report/report.service'
import type { ReportResult } from '@/features/report/report.types'
import { getExpenseReport } from './expense-report.service'
import type { ExpenseReportRow } from './expense-report.types'

// Server Actions for the Expense and Branchwise Expense report pages

const found = (result: ReportResult<ExpenseReportRow>) =>
  `${result.rows.length} expense${result.rows.length === 1 ? '' : 's'} found.`

/** The signed-in user's branch, as the old report showed */
export async function loadExpenseReport(input: unknown): Promise<ActionResult<ReportResult<ExpenseReportRow>>> {
  return runAction(input, { name: 'expenseReport.load', schema: reportRangeSchema }, async (range) => {
    const session = await getAdminSession()
    if (!session) return actionFailure('UNAUTHORIZED', MESSAGES.unauthorized)
    const result = await getExpenseReport(range, await userBranchId(session.userId))
    return actionSuccess(found(result), result)
  })
}

export async function loadBranchwiseExpenseReport(input: unknown): Promise<ActionResult<ReportResult<ExpenseReportRow>>> {
  return runAction(input, { name: 'expenseReport.loadBranchwise', schema: branchReportRangeSchema }, async (range) => {
    const result = await getExpenseReport(range, range.branchId)
    return actionSuccess(found(result), result)
  })
}

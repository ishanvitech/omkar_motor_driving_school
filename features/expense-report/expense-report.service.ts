import 'server-only'
import { money } from '@/features/inward-payment/inward-payment.service'
import { buildReportDocument, reportAmount } from '@/features/report/report.document'
import type { ReportRange } from '@/features/report/report.schema'
import type { ReportResult } from '@/features/report/report.types'
import { EXPENSE_REPORT_COLUMNS } from './expense-report.constants'
import { findExpenses } from './expense-report.repository'
import type { ExpenseReportRow } from './expense-report.types'

// Expense report: a branch's expenses in a date range, with their total

export async function getExpenseReport({ fromDate, toDate }: ReportRange, branchId: number): Promise<ReportResult<ExpenseReportRow>> {
  const stored = await findExpenses(fromDate, toDate, branchId)
  const rows = stored.map((row) => ({
    typeOfExpense: row.typeOfExpense ?? '',
    expenseDate: row.expenseDate ?? '',
    amount: reportAmount(money(row.amount)),
  }))
  return { rows, total: money(stored.reduce((sum, row) => sum + money(row.amount), 0)) }
}

export async function buildExpenseReport(range: ReportRange, branchId: number, subtitle?: string) {
  const { rows, total = 0 } = await getExpenseReport(range, branchId)
  return buildReportDocument({
    name: subtitle ? 'Branchwise Expense Report' : 'Expense Report',
    ...range,
    subtitle,
    columns: EXPENSE_REPORT_COLUMNS,
    rows,
    total: { label: 'Total Expense', amount: total },
    emptyMessage: 'No expense was entered in this period.',
  })
}

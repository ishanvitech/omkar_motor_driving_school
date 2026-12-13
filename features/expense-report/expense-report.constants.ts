import type { ReportColumn } from '@/features/report/report.types'
import type { ExpenseReportRow } from './expense-report.types'

/**
 * The columns of the old ExpenceReport.rdlc, without its Full Name and Vehicle No.: those were only for
 * expenses of a vehicle entry, which are no longer recorded.
 */
export const EXPENSE_REPORT_COLUMNS: ReportColumn<ExpenseReportRow>[] = [
  { key: 'typeOfExpense', header: 'Type Of Expense', width: 50 },
  { key: 'expenseDate', header: 'Date Of Expense', width: 25 },
  { key: 'amount', header: 'Amount', width: 25 },
]

/** /admin/expenseReport/download?format=pdf&fromDate=…&toDate=… */
export const expenseReportDownloadPath = (format: string, fromDate: string, toDate: string) =>
  `/admin/expenseReport/download?${new URLSearchParams({ format, fromDate, toDate })}`

/** /admin/branchwiseExpenseReport/download?format=pdf&fromDate=…&toDate=…&branchId=1 */
export const branchwiseExpenseReportDownloadPath = (format: string, fromDate: string, toDate: string, branchId: number) =>
  `/admin/branchwiseExpenseReport/download?${new URLSearchParams({ format, fromDate, toDate, branchId: String(branchId) })}`

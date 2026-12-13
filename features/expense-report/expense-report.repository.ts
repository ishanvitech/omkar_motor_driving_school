import 'server-only'
import { query, type Db } from '@/lib/db/query'

// SQL for the Expense report (old sp_ExpenceReport / sp_ExpenceReportBranchwise): `dailyexpence` rows
// of one branch whose date falls in a range. Two kinds of rows (see features/school-expense):
//  - school expenses: typeofexpence = expensemaster.ID
//  - money paid out of an inward entry: typeofexpence = -1, with the label in receiptno (old rows only)

export interface StoredExpenseRow {
  typeOfExpense: string | null
  expenseDate: string | null
  /** DECIMAL comes back as a string */
  amount: string | null
}

export function findExpenses(fromDate: string, toDate: string, branchId: number, db?: Db) {
  return query<StoredExpenseRow>(
    `SELECT TRIM(COALESCE(m.TypeOfExpense, d.receiptno, '')) AS typeOfExpense,
            DATE_FORMAT(d.dateofexpence, '%d/%m/%Y') AS expenseDate, d.amount AS amount
     FROM dailyexpence d
     LEFT JOIN expensemaster m ON m.ID = d.typeofexpence
     WHERE d.BranchID = ? AND d.dateofexpence >= ? AND d.dateofexpence < DATE_ADD(?, INTERVAL 1 DAY)
     ORDER BY d.dateofexpence, d.id`,
    [branchId, fromDate, toDate],
    db,
  )
}

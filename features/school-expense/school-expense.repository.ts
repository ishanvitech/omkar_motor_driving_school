import 'server-only'
import { execute, queryOne, type Db } from '@/lib/db/query'

// SQL for `dailyexpence`. It holds two kinds of rows:
//   - school expenses (this feature): typeofexpence = expensemaster.ID, InwardId and receiptno NULL
//   - expenses paid out of an inward entry: typeofexpence = -1, with InwardId and a receiptno label
// No AUTO_INCREMENT or keys, so ids are MAX + 1 under a lock.

/** The next free id. Call inside a transaction; the lock holds until it ends. */
export async function lockNextExpenseId(db: Db) {
  const row = await queryOne<{ nextId: number }>('SELECT COALESCE(MAX(id), 0) + 1 AS nextId FROM dailyexpence FOR UPDATE', [], db)
  return Number(row?.nextId ?? 1)
}

export function insertSchoolExpense(
  expense: { id: number; expenseTypeId: number; expenseDate: string; amount: number; branchId: number; companyId: number },
  db: Db,
) {
  return execute(
    `INSERT INTO dailyexpence (id, typeofexpence, dateofexpence, amount, BranchID, CompanyID, InwardId, receiptno)
     VALUES (?, ?, ?, ?, ?, ?, NULL, NULL)`,
    [expense.id, expense.expenseTypeId, expense.expenseDate, expense.amount, expense.branchId, expense.companyId],
    db,
  )
}

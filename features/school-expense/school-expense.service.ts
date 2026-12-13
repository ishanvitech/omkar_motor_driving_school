import 'server-only'
import { COMPANY_ID } from '@/features/company/company.constants'
import { expenseTypeRepository } from '@/features/expense-type/expense-type.repository'
import { findUserBranchId } from '@/features/user/user.repository'
import { notFoundError } from '@/lib/actions/app-error'
import { transaction } from '@/lib/db/query'
import { insertSchoolExpense, lockNextExpenseId } from './school-expense.repository'
import type { SchoolExpense } from './school-expense.types'

/** Saves a school expense for the branch of the user who enters it */
export async function createSchoolExpense(
  input: { expenseType: number; expenseDate: string; amount: number },
  userId: number,
): Promise<SchoolExpense> {
  return transaction(async (db) => {
    const expenseType = await expenseTypeRepository.findById(input.expenseType, db)
    if (!expenseType) {
      throw notFoundError('This type of expense no longer exists. Reload the page and choose another one.')
    }
    // dailyexpence.BranchID is NOT NULL
    const branchId = await findUserBranchId(userId, db)
    if (branchId === null) {
      throw notFoundError('Your user is not linked to a branch, so the expense cannot be saved. Ask an administrator to assign one.')
    }

    const id = await lockNextExpenseId(db)
    await insertSchoolExpense(
      { id, expenseTypeId: expenseType.id, expenseDate: input.expenseDate, amount: input.amount, branchId, companyId: COMPANY_ID },
      db,
    )
    return { id, expenseTypeId: expenseType.id, expenseType: expenseType.name, expenseDate: input.expenseDate, amount: input.amount }
  })
}

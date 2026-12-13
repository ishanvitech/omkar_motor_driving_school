import { connection } from 'next/server'
import { listExpenseTypes } from '@/features/expense-type/expense-type.service'
import type { ExpenseType } from '@/features/expense-type/expense-type.types'
import { SchoolExpensesForm } from './school-expenses-form'

export default async function SchoolExpensesPage() {
  // Read the list on every request, not once at build time
  await connection()

  // Still render the form if the list can't be loaded; the dropdown explains the problem
  let expenseTypes: ExpenseType[] = []
  let expenseTypesError: string | null = null
  try {
    expenseTypes = await listExpenseTypes()
  } catch (error) {
    console.error('[schoolExpenses.listExpenseTypes]', error)
    expenseTypesError = 'Could not load the types of expense. Please reload the page.'
  }

  return <SchoolExpensesForm expenseTypes={expenseTypes} expenseTypesError={expenseTypesError} />
}

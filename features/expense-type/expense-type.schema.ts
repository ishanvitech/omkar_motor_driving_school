import * as yup from 'yup'
import { masterName } from '@/lib/masters/named-master.schema'

// Shared by the New expense type popup (client) and the addExpenseType action (server).

/** Matches `expensemaster.TypeOfExpense VARCHAR(100)` */
export const EXPENSE_TYPE_NAME_MAX_LENGTH = 100

export const createExpenseTypeSchema = yup.object({
  // e.g. "Fuel", "Vehicle maintenance", "Office rent (Chakan)"
  name: masterName({
    label: 'Type of expense',
    max: EXPENSE_TYPE_NAME_MAX_LENGTH,
    allowedSymbols: String.raw`.,&()'/\-`,
    symbolsHint: ". , & ( ) ' / -",
  }),
})

'use server'

import { createNamedRecord, type NamedMasterActionConfig } from '@/lib/masters/named-master.actions'
import { createExpenseTypeSchema } from './expense-type.schema'
import { expenseTypeService } from './expense-type.service'

// Server Actions for expense types — called from the School Expenses page

const config: NamedMasterActionConfig = {
  name: 'expenseType',
  label: 'Type of expense',
  createSchema: createExpenseTypeSchema,
  // Expense types are only added from School Expenses, never edited
  updateSchema: createExpenseTypeSchema,
  service: expenseTypeService,
}

/** Returns the new type so the page can add it to the dropdown and select it */
export async function addExpenseType(input: unknown) {
  return createNamedRecord(input, config)
}

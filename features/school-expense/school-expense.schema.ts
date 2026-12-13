import * as yup from 'yup'
import { recordId, requiredAmount, requiredPastDate, requiredPastIsoDate, requiredText } from '@/lib/validation'

// Shared by the School Expenses form (client) and the saveSchoolExpense action (server).

/** `dailyexpence.amount` is DECIMAL(18,2); this keeps a mistyped amount (an extra zero or two) out */
export const SCHOOL_EXPENSE_MAX_AMOUNT = 99_99_99_999

const amount = requiredAmount('Expense amount')
  .moreThan(0, 'Expense amount must be more than 0.')
  .max(SCHOOL_EXPENSE_MAX_AMOUNT, 'Expense amount is too large.')
  .test('paise', 'Expense amount can have at most 2 decimal places.', (value) =>
    // With a tolerance, so float error (10.3 * 100 = 1030.0000000000001) doesn't reject a valid amount
    value === undefined || Math.abs(value * 100 - Math.round(value * 100)) < 1e-6,
  )

/** School Expenses form (client): the type is the Select's string value, the date a Dayjs */
export const schoolExpenseFormSchema = yup.object({
  expenseType: requiredText('Type of expense'),
  expenseDate: requiredPastDate('Expense date'),
  amount,
})

/** saveSchoolExpense action (server): the type is `expensemaster.ID`, the date 'YYYY-MM-DD' */
export const saveSchoolExpenseSchema = yup.object({
  expenseType: recordId('type of expense')
    // The Select sends '' when nothing is chosen: that is "required", not "invalid"
    .transform((value, original) => (original === '' ? undefined : value))
    .required('Type of expense is required.'),
  expenseDate: requiredPastIsoDate('Expense date'),
  amount,
})

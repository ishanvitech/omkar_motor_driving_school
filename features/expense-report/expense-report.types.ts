/** A row of the Expense report; dates 'DD/MM/YYYY', the amount as printed ("1,234.50"), anything missing ''. */
export interface ExpenseReportRow {
  typeOfExpense: string
  expenseDate: string
  amount: string
}

/** A school expense as saved in `dailyexpence` */
export interface SchoolExpense {
  id: number
  /** `expensemaster.ID` */
  expenseTypeId: number
  /** The type's name, e.g. "Fuel" */
  expenseType: string
  /** 'YYYY-MM-DD' */
  expenseDate: string
  amount: number
}

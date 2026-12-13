/** A student's fees: their `cashinward` entry (IsStudentOrVehicle = 1) and the payments in `inwarddetails` */
export interface StudentAccount {
  inwardId: number
  firstName: string
  middleName: string
  lastName: string
  /** 'YYYY-MM-DD' */
  birthDate: string | null
  /** cashinward.Dateofwork, the day the student enrolled; 'YYYY-MM-DD' */
  enrollmentDate: string | null
  totalAmount: number
  /** Sum of every payment so far */
  paidAmount: number
  /** totalAmount − paidAmount */
  balanceAmount: number
}

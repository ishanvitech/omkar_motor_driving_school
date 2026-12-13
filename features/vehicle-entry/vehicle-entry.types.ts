/**
 * A vehicle's `cashinward` entry (IsStudentOrVehicle = 2, made on Vehicle Daily Work) with its fees
 * and where it is in the office's flow: entered (IsReady) on Vehicle Entry, then issued (Isissued)
 * on Vehicle Issue.
 */
export interface VehicleInward {
  inwardId: number
  vehicleNo: string
  vehicleClass: string
  /** cashinward.Dateofwork, 'YYYY-MM-DD' */
  dateOfWork: string | null
  /** First, middle and last name */
  name: string
  address: string
  phoneNo: string
  totalAmount: number
  paidAmount: number
  balanceAmount: number
  /** Comma separated, with the "other" type of work added */
  typeOfWork: string
  /** Comma separated, with the "other" document added */
  documentsSubmitted: string
  pendingReason: string
  entered: boolean
  issued: boolean
  issuedTo: string
  /** 'YYYY-MM-DD' */
  issuedOn: string | null
}

/** A row of the Income report: one payment received. The date is 'DD/MM/YYYY', the amount as printed. */
export interface IncomeReportRow {
  fullName: string
  typeOfWork: string
  vehicleNo: string
  paidAmount: string
  receivedOn: string
}

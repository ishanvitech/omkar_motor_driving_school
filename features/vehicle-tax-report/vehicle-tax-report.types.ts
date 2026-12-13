/** A row of the Vehicle Tax Expiry report. Dates are 'DD/MM/YYYY'; anything missing is ''. */
export interface TaxExpiryRow {
  vehicleNo: string
  ownerName: string
  phoneNo: string
  taxFrom: string
  taxTo: string
}

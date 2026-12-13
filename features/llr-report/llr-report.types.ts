/** A row of the LLR (learning licence) Expiry report. Dates are 'DD/MM/YYYY'; anything missing is ''. */
export interface LlrExpiryRow {
  fullName: string
  birthDate: string
  licenceNo: string
  vehicleClass: string
  expiryDate: string
}

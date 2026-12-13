/** A row of the Permanent Licence Expiry report. Dates are 'DD/MM/YYYY'; anything missing is ''. */
export interface PermanentLicenceRow {
  fullName: string
  birthDate: string
  licenceNo: string
  vehicleClass: string
  expiryDate: string
}

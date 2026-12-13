/** A row of the Vehicle PUC Expiry report. Dates are 'DD/MM/YYYY'; anything missing is ''. */
export interface PucExpiryRow {
  vehicleNo: string
  ownerName: string
  phoneNo: string
  pucFrom: string
  pucTo: string
}

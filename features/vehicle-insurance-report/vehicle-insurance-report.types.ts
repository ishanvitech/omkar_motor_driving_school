/** A row of the Vehicle Insurance Expiry report. Dates are 'DD/MM/YYYY'; anything missing is ''. */
export interface InsuranceExpiryRow {
  vehicleNo: string
  ownerName: string
  phoneNo: string
  ownerPhone: string
  insuranceFrom: string
  insuranceTo: string
  registrationDate: string
  /** "MARUTI UDYOG LTD ( ALTO )" */
  makeModel: string
  gvw: string
  insuranceCompany: string
  policyNo: string
  taxTo: string
}

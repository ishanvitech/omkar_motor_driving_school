/** A row of the Vehicle Fitness Expiry report. Dates are 'DD/MM/YYYY'; anything missing is ''. */
export interface FitnessExpiryRow {
  vehicleNo: string
  ownerName: string
  phoneNo: string
  fitnessFrom: string
  fitnessTo: string
}

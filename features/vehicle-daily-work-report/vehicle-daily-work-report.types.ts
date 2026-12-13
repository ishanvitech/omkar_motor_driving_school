/** A row of the Vehicle Daily Work report: a vehicle entry made in the period, and where it is */
export interface VehicleDailyWorkRow {
  inwardId: string
  vehicleNo: string
  firstName: string
  middleName: string
  lastName: string
  /** 'Y' / 'N' as stored */
  isSubmitted: string
  isReady: string
  isIssued: string
  issuedTo: string
  pendingReason: string
}

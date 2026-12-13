/** A row of `taxmaster`: OTT, Yearly, Quarterly, Double Quarterly */
export interface TaxType {
  id: number
  name: string
}

/**
 * An owner of saved vehicles, for Select owner on Add Vehicle. There is no owner table: vehicles with
 * the same owner name and mobile no. are taken as one owner, with the details of the newest vehicle.
 */
export interface VehicleOwner {
  /** VehicleID of the newest vehicle; identifies the owner in the list */
  id: number
  firstName: string
  middleName: string
  lastName: string
  /** '' when none (or not a usable number) is stored */
  mobileNo: string
  address: string
  /** 'YYYY-MM-DD' */
  birthDate: string | null
  /** How many saved vehicles they have */
  vehicles: number
}

/** A saved vehicle found by Search Vehicle */
export interface VehicleSearchRow {
  vehicleNo: string
  ownerName: string
  vehicleClass: string
}

/**
 * A saved vehicle as the Vehicle Master form shows it. Gathered from `vehicalmaster` and its
 * `tax`, `insurence`, `permit`, `fitness` and `puc` rows. Dates are 'YYYY-MM-DD' or null;
 * missing text is ''.
 */
export interface VehicleRecord {
  /** As stored, e.g. "MH14KA-4884" */
  vehicleNo: string
  vehicleClass: string
  ownerFirstName: string
  ownerMiddleName: string
  ownerLastName: string
  birthDate: string | null
  address: string
  mobileNo: string
  make: string
  registrationDate: string | null
  model: string
  engineNo: string
  chassisNo: string
  arrivedDate: string | null
  region: string
  bodyType: string
  seatingCapacity: string
  rrCbr: string
  rlw: string
  uw: string
  lc: string
  transferOwner: string
  transferSonOf: string
  transferAddress: string
  transferPhone: string
  /** taxmaster id as text, or '' when none was chosen */
  tax: string
  taxFrom: string | null
  taxTo: string | null
  taxReceiptNo: string
  taxDate: string | null
  insuranceCompany: string
  policyNo: string
  insuranceFrom: string | null
  insuranceTo: string | null
  regionalPermitNo: string
  regionalPermitFrom: string | null
  regionalPermitTo: string | null
  nationalPermitNo: string
  nationalPermitFrom: string | null
  nationalPermitTo: string | null
  fitnessFrom: string | null
  fitnessTo: string | null
  pucFrom: string | null
  pucTo: string | null
  professionalTaxFrom: string | null
  professionalTaxTo: string | null
  professionalTaxReceiptNo: string
  environmentalTaxFrom: string | null
  environmentalTaxTo: string | null
  environmentalTaxReceiptNo: string
  speedGovernorNo: string
  speedGovernorCompany: string
  sealNo: string
  speedGovernorDate: string | null
  nocFromState: string
  nocFrom: string
  nocIssuedTo: string
  nocToState: string
}

/** A row of the vehicles table */
export interface VehicleListRow {
  vehicleNo: string
  ownerName: string
  /** '' when none is stored */
  mobileNo: string
  vehicleClass: string
  make: string
  model: string
  /** 'YYYY-MM-DD' */
  registrationDate: string | null
}

/** One page of the vehicles table, and how many vehicles match in all */
export interface VehiclePage {
  rows: VehicleListRow[]
  total: number
}

/** What the form edits: everything but the vehicle no., which identifies the vehicle */
export type VehicleFields = Omit<VehicleRecord, 'vehicleNo'>

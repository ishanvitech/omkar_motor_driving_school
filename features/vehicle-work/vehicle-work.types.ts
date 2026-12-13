import type { VehicleSearchRow } from '@/features/vehicle/vehicle.types'

/** One row of the Search Vehicle results: a vehicle work entry (`cashinward`, IsStudentOrVehicle = 2) */
export interface VehicleWorkResult {
  inwardId: number
  vehicleNo: string
  /** cashinward.Dateofwork, 'YYYY-MM-DD' */
  dateOfWork: string | null
  firstName: string
  middleName: string
  lastName: string
  /** cashinward.TypeOfWork, e.g. "Tax, Insurance" (stored comma-separated) */
  typeOfWork: string
}

/** Search Vehicle: the work entries found, or, when there are none, the matching saved vehicles */
export interface VehicleSearchResults {
  entries: VehicleWorkResult[]
  vehicles: VehicleSearchRow[]
}

/** One row of the entries table on Vehicle Daily Work */
export interface VehicleWorkListRow {
  inwardId: number
  vehicleNo: string
  ownerName: string
  /** 'YYYY-MM-DD' */
  dateOfWork: string | null
  typeOfWork: string
  totalAmount: number
  /** Everything received for the entry so far */
  paidAmount: number
  /** Total less paid */
  balanceAmount: number
}

/** One page of the entries table, and how many entries match in all */
export interface VehicleWorkPage {
  rows: VehicleWorkListRow[]
  total: number
}

/** The owner's details from a vehicle's latest work entry, to fill a new form */
export interface LastVehicleOwner {
  /** The entry they come from */
  inwardId: number
  dateOfWork: string | null
  vehicleClass: string
  firstName: string
  middleName: string
  lastName: string
  birthDate: string | null
  phoneNo: string
  phoneNo2: string
  address: string
}

/** One vehicle work entry as the Vehicle Daily Work form shows it: `cashinward` plus its payments */
export interface VehicleWorkEntry {
  inwardId: number
  vehicleNo: string
  /** cashinward.class, stored as the class name */
  vehicleClass: string
  firstName: string
  middleName: string
  lastName: string
  /** 'YYYY-MM-DD' */
  birthDate: string | null
  phoneNo: string
  phoneNo2: string
  address: string
  /** inwardtypemaster.InwardTypeID, as a string for the Select */
  cashType: string
  /** 'YYYY-MM-DD' */
  dateOfWork: string | null
  typesOfWork: string[]
  otherWork: string
  documents: string[]
  otherDocument: string
  totalAmount: number
  /** Sum of the entry's `inwarddetails` payments */
  paidAmount: number
}

/** The middle / last names available once a first name (and optionally middle name) is chosen */
export interface VehicleOwnerNameOptions {
  middleNames: string[]
  lastNames: string[]
}

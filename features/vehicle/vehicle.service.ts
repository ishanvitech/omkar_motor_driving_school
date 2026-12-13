import 'server-only'
import { conflictError, notFoundError } from '@/lib/actions/app-error'
import { transaction } from '@/lib/db/query'
import {
  countVehicles,
  findOwners,
  findTaxTypes,
  findVehicleByNo,
  findVehiclePage,
  insertVehicle,
  lockNextVehicleId,
  lockVehicle,
  updateVehicleColumns,
  type StoredVehicle,
  type VehicleColumns,
} from './vehicle.repository'
import { VEHICLE_FIELDS } from './vehicle.schema'
import type { VehicleFields, VehicleOwner, VehiclePage, VehicleRecord } from './vehicle.types'

/** For the Tax dropdown, loaded with the page */
export function listTaxTypes() {
  return findTaxTypes()
}

/** Enough to find someone; more letters narrow it down */
const OWNER_SEARCH_LIMIT = 20

/** For Select owner on Add Vehicle */
export async function searchOwners(search: string): Promise<VehicleOwner[]> {
  const owners = await findOwners(search.replace(/\s+/g, ' ').trim(), OWNER_SEARCH_LIMIT)
  return owners.map((owner) => ({ ...owner, id: Number(owner.id), vehicles: Number(owner.vehicles) }))
}

/**
 * Old rows write the same number both ways ("MH14MH-758" and "MH14MH-0758"), so both spellings are
 * tried; the one typed comes first.
 */
function vehicleNoSpellings(series: string, number: string) {
  const plain = number.replace(/^0+(?=\d)/, '')
  return [...new Set([number, plain, plain.padStart(4, '0')])].map((spelling) => `${series}-${spelling}`)
}

// Old rows store a missing phone as 0 or -1
const phone = (value: number | string | null) => (value !== null && Number(value) > 0 ? String(value) : '')

function toRecord(row: StoredVehicle): VehicleRecord {
  return {
    vehicleNo: row.vehicleNo,
    vehicleClass: row.vehicleClass,
    ownerFirstName: row.firstName,
    ownerMiddleName: row.middleName,
    ownerLastName: row.lastName,
    birthDate: row.birthDate,
    address: row.address,
    mobileNo: phone(row.ownerPhone),
    make: row.make,
    registrationDate: row.registrationDate,
    model: row.model,
    engineNo: row.engineNo,
    chassisNo: row.chassisNo,
    arrivedDate: row.arrivedDate,
    region: row.region,
    bodyType: row.bodyType,
    seatingCapacity: row.seatingCapacity,
    rrCbr: row.rrCbr,
    rlw: row.rlw,
    uw: row.uw,
    lc: row.lc,
    transferOwner: row.transferOwner,
    transferSonOf: row.transferRelation,
    transferAddress: row.transferAddress,
    transferPhone: phone(row.transferPhone),
    // A taxmaster id; old rows also hold "Select" or '' for none
    tax: /^\d+$/.test(row.taxType) ? row.taxType : '',
    taxFrom: row.taxFrom,
    taxTo: row.taxTo,
    taxReceiptNo: row.taxReceiptNo,
    taxDate: row.taxDate,
    insuranceCompany: row.insuranceCompany,
    policyNo: row.policyNo,
    insuranceFrom: row.insuranceFrom,
    insuranceTo: row.insuranceTo,
    regionalPermitNo: row.regionalPermitNo,
    regionalPermitFrom: row.regionalPermitFrom,
    regionalPermitTo: row.regionalPermitTo,
    nationalPermitNo: row.nationalPermitNo,
    nationalPermitFrom: row.nationalPermitFrom,
    nationalPermitTo: row.nationalPermitTo,
    fitnessFrom: row.fitnessFrom,
    fitnessTo: row.fitnessTo,
    pucFrom: row.pucFrom,
    pucTo: row.pucTo,
    professionalTaxFrom: row.professionalTaxFrom,
    professionalTaxTo: row.professionalTaxTo,
    // The "receipt date" columns are text and hold receipt numbers
    professionalTaxReceiptNo: row.professionalTaxReceipt,
    environmentalTaxFrom: row.environmentalTaxFrom,
    environmentalTaxTo: row.environmentalTaxTo,
    environmentalTaxReceiptNo: row.environmentalTaxReceipt,
    speedGovernorNo: row.speedGovernorNo,
    speedGovernorCompany: row.speedGovernorCompany,
    sealNo: row.sealNo,
    speedGovernorDate: row.speedGovernorDate,
    nocFromState: row.nocFromState,
    nocFrom: row.nocFrom,
    nocIssuedTo: row.nocTo,
    nocToState: row.nocToState,
  }
}

/** The saved vehicle with this number, or null for a new one */
export async function getVehicle(series: string, number: string): Promise<VehicleRecord | null> {
  const row = await findVehicleByNo(vehicleNoSpellings(series, number))
  return row ? toRecord(row) : null
}

/** One page of the vehicles table, newest first; the search matches vehicle no., owner name or mobile no. */
export async function listVehicles(search: string, pageIndex: number, pageSize: number): Promise<VehiclePage> {
  const text = search.replace(/\s+/g, ' ').trim() || null
  const [rows, total] = await Promise.all([
    findVehiclePage(text, pageIndex * pageSize, pageSize),
    countVehicles(text),
  ])
  return { rows: rows.map((row) => ({ ...row, mobileNo: phone(row.mobileNo) })), total }
}

/** The vehicle stored under exactly this number, for the edit page ("MH14MH-758" isn't "MH14MH-0758" here) */
export async function getVehicleByStoredNo(vehicleNo: string): Promise<VehicleRecord | null> {
  const row = await findVehicleByNo([vehicleNo])
  return row ? toRecord(row) : null
}

const isPhone = (field: keyof VehicleFields) => field === 'mobileNo' || field === 'transferPhone'
// The NOC "from" / "to" fields are RTO names
const isDate = (field: keyof VehicleFields) => /(From|To|Date)$/.test(field) && !field.startsWith('noc')

/** A field as its column stores it: no date is NULL, no phone is -1, no text is '' */
function toStored(field: keyof VehicleFields, value: string | null | undefined) {
  if (isDate(field)) return value || null
  if (isPhone(field)) return Number(value?.replace(/\D/g, '') || -1)
  return value ?? ''
}

/** The whole name, stored next to its parts. `ownername` is VARCHAR(100), and so is each part. */
function ownerName(parts: Partial<VehicleFields>) {
  const name = [parts.ownerFirstName, parts.ownerMiddleName, parts.ownerLastName].filter(Boolean).join(' ')
  if (name.length > 100) {
    throw conflictError('The owner name is too long. First, middle and last name together can be at most 100 characters.', {
      ownerFirstName: 'Owner name is too long.',
    })
  }
  return name
}

/** Adds a vehicle, unless its number is already saved in either spelling. Returns its vehicle no. */
export async function createVehicle(series: string, number: string, fields: Partial<VehicleFields>): Promise<string> {
  const vehicleNo = `${series}-${number}`
  return transaction(async (db) => {
    const vehicleId = await lockNextVehicleId(db)
    const existing = await findVehicleByNo(vehicleNoSpellings(series, number), db)
    if (existing) {
      throw conflictError(`Vehicle "${existing.vehicleNo}" is already saved. Use Edit in the vehicles list to change it.`, {
        vehicleNo: 'This vehicle is already saved.',
      })
    }
    const values: VehicleColumns = Object.fromEntries(VEHICLE_FIELDS.map((field) => [field, toStored(field, fields[field])]))
    await insertVehicle(vehicleId, vehicleNo, { ...values, ownerName: ownerName(fields) }, db)
    return vehicleNo
  })
}

/** Saves the fields present in `changes`; the others stay exactly as stored */
export async function editVehicle(vehicleNo: string, changes: Partial<VehicleFields>): Promise<void> {
  const changed = VEHICLE_FIELDS.filter((field) => field in changes)
  await transaction(async (db) => {
    const existing = await lockVehicle(vehicleNo, db)
    if (!existing) {
      throw notFoundError(`Vehicle "${vehicleNo}" no longer exists. It may have been deleted by someone else.`)
    }
    const values: VehicleColumns = Object.fromEntries(changed.map((field) => [field, toStored(field, changes[field])]))
    // `existing` holds the name parts
    if (changed.some((field) => field in existing)) values.ownerName = ownerName({ ...existing, ...changes })
    await updateVehicleColumns(vehicleNo, values, db)
  })
}

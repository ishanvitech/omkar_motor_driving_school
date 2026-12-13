import 'server-only'
import dayjs from 'dayjs'
import { conflictError, notFoundError } from '@/lib/actions/app-error'
import { transaction, type Db } from '@/lib/db/query'
import {
  deletePayment,
  findPayments,
  insertPayment,
  lockNextPaymentId,
  updatePaymentAmount,
} from '@/features/inward-payment/inward-payment.repository'
import { money, sumPayments } from '@/features/inward-payment/inward-payment.service'
import { findInwardTypes } from '@/features/inward-type/inward-type.repository'
import { findUserBranchId } from '@/features/user/user.repository'
import { searchVehicles } from '@/features/vehicle/vehicle.repository'
import {
  countVehicleWork,
  findLatestVehicleWorkId,
  findOwnerFirstNames,
  findOwnerLastNames,
  findOwnerMiddleNames,
  findVehicleWorkById,
  findVehicleWorkPage,
  insertVehicleWork,
  lockNextInwardId,
  SEARCH_LIMIT,
  searchVehicleWork,
  updateVehicleWork,
  type StoredVehicleWork,
  type VehicleWorkRow,
} from './vehicle-work.repository'
import {
  DOCUMENTS,
  phoneNumber,
  TYPES_OF_WORK,
  type SaveVehicleWorkInput,
  type UpdateVehicleWorkInput,
} from './vehicle-work.schema'
import type {
  LastVehicleOwner,
  VehicleOwnerNameOptions,
  VehicleSearchResults,
  VehicleWorkEntry,
  VehicleWorkPage,
} from './vehicle-work.types'

// Search Vehicle. The schema has already trimmed the values; inner spaces are collapsed here so names
// compare like the normalised database values, and vehicle numbers lose spaces, dashes and case.

const collapse = (value: string | undefined | null) => value?.replace(/\s+/g, ' ').trim() || null
const vehicleNoKey = (value: string | undefined | null) => value?.replace(/[\s-]/g, '').toUpperCase() || null

/** For the First name dropdown, loaded with the page */
export function listVehicleOwnerFirstNames() {
  return findOwnerFirstNames()
}

/** Middle names for a first name; last names for that first name (and middle name, if chosen) */
export async function getVehicleOwnerNameOptions(
  firstName: string,
  middleName?: string | null,
): Promise<VehicleOwnerNameOptions> {
  const first = collapse(firstName) as string
  const middle = collapse(middleName)
  const [middleNames, lastNames] = await Promise.all([findOwnerMiddleNames(first), findOwnerLastNames(first, middle)])
  return { middleNames, lastNames }
}

/** The work entries that match; when there are none, the saved vehicles (Vehicle Master) that do */
export async function findVehicleWork(filters: {
  firstName?: string | null
  middleName?: string | null
  lastName?: string | null
  vehicleNo?: string | null
}): Promise<VehicleSearchResults> {
  const search = {
    firstName: collapse(filters.firstName),
    middleName: collapse(filters.middleName),
    lastName: collapse(filters.lastName),
    vehicleNo: vehicleNoKey(filters.vehicleNo),
  }
  const entries = await searchVehicleWork(search)
  return { entries, vehicles: entries.length === 0 ? await searchVehicles(search, SEARCH_LIMIT) : [] }
}

/** "MH14 BJ-758" → MH14BJ758 and MH14BJ0758: old entries write the same number both ways */
function vehicleNoSpellings(vehicleNo: string) {
  const key = vehicleNoKey(vehicleNo) ?? ''
  const [, series, number] = key.match(/^(.*\D)0*(\d+)$/) ?? []
  return series ? [...new Set([key, series + number, series + number.padStart(4, '0')])] : [key]
}

/** The owner's details from the vehicle's latest entry, or null when it has none */
export async function getLastVehicleOwner(vehicleNo: string): Promise<LastVehicleOwner | null> {
  const latest = await findLatestVehicleWorkId(vehicleNoSpellings(vehicleNo))
  const row = latest && (await findVehicleWorkById(Number(latest.inwardId)))
  if (!row) return null
  const { inwardId, dateOfWork, vehicleClass, firstName, middleName, lastName, birthDate, phoneNo, phoneNo2, address } =
    toEntry(row, 0)
  return { inwardId, dateOfWork, vehicleClass, firstName, middleName, lastName, birthDate, phoneNo, phoneNo2, address }
}

/** One page of the user's branch's entries, newest first */
export async function listVehicleWork(
  search: string,
  pageIndex: number,
  pageSize: number,
  userId: number,
): Promise<VehicleWorkPage> {
  const branchId = await findUserBranchId(userId)
  if (branchId === null) return { rows: [], total: 0 }
  const text = collapse(search)
  const [rows, total] = await Promise.all([
    findVehicleWorkPage(branchId, text, pageIndex * pageSize, pageSize),
    countVehicleWork(branchId, text),
  ])
  return {
    rows: rows.map((row) => {
      const totalAmount = money(row.totalAmount)
      const paidAmount = money(row.paidAmount)
      return {
        ...row,
        inwardId: Number(row.inwardId),
        totalAmount,
        paidAmount,
        balanceAmount: money(totalAmount - paidAmount),
      }
    }),
    total,
  }
}

// ── Vehicle Daily Work ──
// An entry is a `cashinward` row (IsStudentOrVehicle = 2). What was paid is kept separately in
// `inwarddetails`, one row per payment; the first one is the payment taken with the entry, later ones
// are receipts. The form's paid amount is the total of all of them.

/** Ticked items in the form's order, then "other": "Tax,Insurance,P.BUS TO(SC-21+)" */
const joinList = (allowed: string[], ticked: string[], other: string | undefined) =>
  [...allowed.filter((item) => ticked.includes(item)), other].filter(Boolean).join(',')

/** The ticked items back out of a stored list; anything else in it is the "other" text */
const splitList = (allowed: string[], stored: string) => {
  const items = stored.split(',').map((item) => item.trim().toLowerCase())
  return allowed.filter((item) => items.includes(item.toLowerCase()))
}

/** Empty cash type means the first one ("Cash"); a chosen one must still exist */
async function resolveInwardTypeId(cashType: string | undefined, db: Db) {
  const types = await findInwardTypes(db)
  const type = cashType ? types.find((t) => t.id === Number(cashType)) : types[0]
  if (!type) throw notFoundError('The selected cash type no longer exists. Reload the page and pick another.')
  return type.id
}

function toRow(input: SaveVehicleWorkInput, inwardTypeId: number): VehicleWorkRow {
  return {
    inwardTypeId,
    firstName: input.firstName,
    middleName: input.middleName,
    lastName: input.lastName,
    address: input.address,
    phoneNo: phoneNumber(input.phoneNo) as number,
    phoneNo2: phoneNumber(input.phoneNo2) ?? -1,
    birthDate: input.birthDate || null,
    // Not required on the form, but the column is NOT NULL
    dateOfWork: input.dateOfWork || dayjs().format('YYYY-MM-DD'),
    typeOfWork: joinList(TYPES_OF_WORK, input.typesOfWork, input.otherWork),
    docSubmitted: joinList(DOCUMENTS, input.documents, input.otherDocument),
    vehicleNo: input.vehicleNo,
    vehicleClass: input.vehicleClass ?? '',
    totalAmount: money(input.totalAmount),
    otherTypeOfWork: input.otherWork ?? '',
    otherDocSubmitted: input.otherDocument ?? '',
  }
}

function toEntry(row: StoredVehicleWork, paidAmount: number): VehicleWorkEntry {
  // Old rows store a missing phone as 0 or -1
  const phone = (value: number | null) => (value && value > 0 ? String(value) : '')
  return {
    inwardId: Number(row.inwardId),
    vehicleNo: row.vehicleNo,
    vehicleClass: row.vehicleClass,
    firstName: row.firstName,
    middleName: row.middleName,
    lastName: row.lastName,
    birthDate: row.birthDate,
    phoneNo: phone(row.phoneNo),
    phoneNo2: phone(row.phoneNo2),
    address: row.address,
    cashType: String(row.inwardTypeId),
    dateOfWork: row.dateOfWork,
    typesOfWork: splitList(TYPES_OF_WORK, row.typeOfWork),
    otherWork: row.otherTypeOfWork,
    documents: splitList(DOCUMENTS, row.docSubmitted),
    otherDocument: row.otherDocSubmitted,
    totalAmount: money(row.totalAmount),
    paidAmount,
  }
}

/** Saves a new entry, and the amount paid now as its first payment. Returns it with its new inward ID. */
export async function createVehicleWork(input: SaveVehicleWorkInput, userId: number): Promise<VehicleWorkEntry> {
  return transaction(async (db) => {
    const row = toRow(input, await resolveInwardTypeId(input.cashType, db))
    const branchId = await findUserBranchId(userId, db)

    const inwardId = await lockNextInwardId(db)
    await insertVehicleWork({ ...row, inwardId, registeredBy: userId, branchId }, db)

    const paid = money(input.paidAmount)
    if (paid > 0) {
      const id = await lockNextPaymentId(db)
      await insertPayment({ id, inwardId, amount: paid, receivedOn: row.dateOfWork, receivedBy: userId, branchId }, db)
    }

    const saved = await findVehicleWorkById(inwardId, db)
    return toEntry(saved as StoredVehicleWork, paid)
  })
}

export async function getVehicleWork(inwardId: number): Promise<VehicleWorkEntry> {
  const [row, payments] = await Promise.all([findVehicleWorkById(inwardId), findPayments(inwardId)])
  if (!row) throw notFoundError(`No vehicle entry has inward ID ${inwardId}.`)
  return toEntry(row, sumPayments(payments))
}

/**
 * Saves changes to an entry. A changed paid amount changes the payment taken with the entry;
 * receipts taken later stay as they are, so the paid amount can't go below their total.
 */
export async function editVehicleWork(input: UpdateVehicleWorkInput, userId: number): Promise<VehicleWorkEntry> {
  return transaction(async (db) => {
    const existing = await findVehicleWorkById(input.inwardId, db, true)
    if (!existing) {
      throw notFoundError(`Vehicle entry ${input.inwardId} no longer exists. It may have been deleted by someone else.`)
    }

    const row = toRow(input, await resolveInwardTypeId(input.cashType, db))
    const [first, ...later] = await findPayments(input.inwardId, db, true)
    const laterTotal = sumPayments(later)
    const paid = money(input.paidAmount)
    const firstAmount = money(paid - laterTotal)
    if (firstAmount < 0) {
      const message = `Receipts of ${laterTotal} were already taken for this entry, so the paid amount cannot be less than that.`
      throw conflictError(message, { paidAmount: `Paid amount cannot be less than ${laterTotal} (receipts already taken).` })
    }

    await updateVehicleWork({ ...row, inwardId: input.inwardId }, db)

    // With later receipts the first row stays (at 0), so the next edit still changes the same payment
    if (first && (firstAmount > 0 || later.length > 0)) {
      await updatePaymentAmount(first.id, input.inwardId, firstAmount, db)
    } else if (first) {
      await deletePayment(first.id, input.inwardId, db)
    } else if (firstAmount > 0) {
      const id = await lockNextPaymentId(db)
      const branchId = await findUserBranchId(userId, db)
      await insertPayment(
        { id, inwardId: input.inwardId, amount: firstAmount, receivedOn: row.dateOfWork, receivedBy: userId, branchId },
        db,
      )
    }

    const saved = await findVehicleWorkById(input.inwardId, db)
    return toEntry(saved as StoredVehicleWork, paid)
  })
}

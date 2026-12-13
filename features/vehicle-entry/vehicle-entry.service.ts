import 'server-only'
import { conflictError, notFoundError } from '@/lib/actions/app-error'
import { transaction, type Db } from '@/lib/db/query'
import { findPayments } from '@/features/inward-payment/inward-payment.repository'
import { money, sumPayments } from '@/features/inward-payment/inward-payment.service'
import { findVehicleInward, markVehicleEntered, type StoredVehicleInward } from './vehicle-entry.repository'
import type { VehicleInward } from './vehicle-entry.types'

// Vehicle Entry (old VehicleEntry.aspx): the office marks a vehicle's work as entered/ready.
// The old page also refused entries not yet "submitted" (cashinward.IsSubmitted = 'Y'), but no screen
// in the old or new system ever sets IsSubmitted, so that check would block every entry; it's left out.

const withOther = (list: string, other: string) => [list, other].filter(Boolean).join(',')
const phone = (value: string | null) => (value && Number(value) > 0 ? value : '')
const isYes = (value: string) => value.toUpperCase() === 'Y'

export const notAVehicle = (inwardId: number) => notFoundError(`No vehicle entry has inward ID ${inwardId}.`)

function toVehicleInward(row: StoredVehicleInward, payments: { amount: string | null }[]): VehicleInward {
  const totalAmount = money(row.totalAmount)
  const paidAmount = sumPayments(payments)
  return {
    inwardId: Number(row.inwardId),
    vehicleNo: row.vehicleNo,
    vehicleClass: row.vehicleClass,
    dateOfWork: row.dateOfWork,
    name: [row.firstName, row.middleName, row.lastName].filter((part) => part && part !== '.').join(' '),
    address: row.address,
    phoneNo: phone(row.phoneNo),
    totalAmount,
    paidAmount,
    balanceAmount: money(totalAmount - paidAmount),
    typeOfWork: withOther(row.typeOfWork, row.otherTypeOfWork),
    documentsSubmitted: withOther(row.docSubmitted, row.otherDocSubmitted),
    pendingReason: row.pendingReason,
    entered: isYes(row.isReady),
    issued: isYes(row.isIssued),
    issuedTo: row.issuedTo,
    issuedOn: row.issuedOn,
  }
}

/** The vehicle entry with its fees; throws NOT_FOUND when the inward ID isn't a vehicle's. `lock` holds the entry and its payments until the transaction ends. */
export async function getVehicleInward(inwardId: number, db?: Db, lock = false): Promise<VehicleInward> {
  const row = await findVehicleInward(inwardId, db, lock)
  if (!row) throw notAVehicle(inwardId)
  return toVehicleInward(row, await findPayments(inwardId, db, lock))
}

export async function enterVehicle(inwardId: number): Promise<VehicleInward> {
  return transaction(async (db) => {
    const vehicle = await getVehicleInward(inwardId, db, true)
    if (vehicle.entered) {
      throw conflictError(`Vehicle ${vehicle.vehicleNo || `for inward ID ${inwardId}`} is already entered.`)
    }
    await markVehicleEntered(inwardId, db)
    return { ...vehicle, entered: true, pendingReason: '' }
  })
}

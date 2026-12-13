import 'server-only'
import dayjs from 'dayjs'
import { MESSAGES } from '@/lib/actions/action-result'
import { AppError, conflictError } from '@/lib/actions/app-error'
import { transaction } from '@/lib/db/query'
import { insertPayment, lockNextPaymentId } from '@/features/inward-payment/inward-payment.repository'
import { money } from '@/features/inward-payment/inward-payment.service'
import { getVehicleInward } from '@/features/vehicle-entry/vehicle-entry.service'
import type { VehicleInward } from '@/features/vehicle-entry/vehicle-entry.types'
import { findUserBranchId } from '@/features/user/user.repository'
import type { CreateVehicleReceiptInput } from './vehicle-receipt.schema'

// Receipt From Vehicle (old ReceiptFromVehicle.aspx): money paid later for a vehicle's work. Each
// receipt is one more `inwarddetails` row against the inward ID, as for a student.

/** Records a payment and returns the vehicle entry with its fees after it */
export async function createVehicleReceipt(input: CreateVehicleReceiptInput, userId: number): Promise<VehicleInward> {
  return transaction(async (db) => {
    // Lock the entry, then its payments: two receipts at once can't both take the same balance
    const vehicle = await getVehicleInward(input.inwardId, db, true)
    const { balanceAmount } = vehicle

    const paid = money(input.paidAmount)
    if (balanceAmount <= 0) {
      throw conflictError(`The fees for inward ID ${input.inwardId} are already fully paid.`, {
        paidAmount: 'Nothing is left to pay.',
      })
    }
    if (paid > balanceAmount) {
      throw conflictError(`Paid amount cannot be more than the balance of ${balanceAmount}.`, {
        paidAmount: `Paid amount cannot be more than the balance of ${balanceAmount}.`,
      })
    }
    if (vehicle.dateOfWork && dayjs(input.receivedOn).isBefore(vehicle.dateOfWork, 'day')) {
      throw new AppError('VALIDATION', MESSAGES.validation, {
        receivedOn: `Date cannot be before the date of work (${dayjs(vehicle.dateOfWork).format('DD/MM/YYYY')}).`,
      })
    }

    const id = await lockNextPaymentId(db)
    const branchId = await findUserBranchId(userId, db)
    await insertPayment(
      { id, inwardId: input.inwardId, amount: paid, receivedOn: input.receivedOn, receivedBy: userId, branchId },
      db,
    )
    return getVehicleInward(input.inwardId, db)
  })
}

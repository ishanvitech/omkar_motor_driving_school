import 'server-only'
import { notFoundError } from '@/lib/actions/app-error'
import { transaction } from '@/lib/db/query'
import { findCashPartyById } from '@/features/cash-party/cash-party.repository'
import { insertPayment, lockNextPaymentId } from '@/features/inward-payment/inward-payment.repository'
import { money } from '@/features/inward-payment/inward-payment.service'
import { findInwardTypes } from '@/features/inward-type/inward-type.repository'
import { findUserBranchId } from '@/features/user/user.repository'
import { lockNextInwardId } from '@/features/vehicle-work/vehicle-work.repository'
import { insertPartyInward } from './received-cash.repository'
import type { SaveReceivedCashInput } from './received-cash.schema'
import type { ReceivedCash } from './received-cash.types'

/**
 * Saves cash received from a party (old CashReceived.aspx): the entry, and the whole amount as its one
 * payment, so it counts in the Income report. Both are saved or neither is.
 */
export async function createReceivedCash(input: SaveReceivedCashInput, userId: number): Promise<ReceivedCash> {
  return transaction(async (db) => {
    const party = await findCashPartyById(input.receivedFrom, db)
    if (!party) throw notFoundError('This party no longer exists. Reload the page and choose another one.')
    const cashType = (await findInwardTypes(db)).find((type) => type.id === input.cashType)
    if (!cashType) throw notFoundError('The selected cash type no longer exists. Reload the page and pick another.')
    const branchId = await findUserBranchId(userId, db)
    const amount = money(input.amount)

    const inwardId = await lockNextInwardId(db)
    await insertPartyInward(
      {
        inwardId,
        inwardTypeId: cashType.id,
        partyId: party.id,
        partyName: party.name,
        receivedDate: input.receivedDate,
        typeOfWork: input.typeOfWork,
        amount,
        registeredBy: userId,
        branchId,
      },
      db,
    )
    const paymentId = await lockNextPaymentId(db)
    await insertPayment(
      { id: paymentId, inwardId, amount, receivedOn: input.receivedDate, receivedBy: userId, branchId },
      db,
    )

    return { inwardId, receivedFrom: party.name, receivedDate: input.receivedDate, amount }
  })
}

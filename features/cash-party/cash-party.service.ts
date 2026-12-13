import 'server-only'
import { conflictError } from '@/lib/actions/app-error'
import { transaction } from '@/lib/db/query'
import {
  findCashParties,
  findCashPartyByName,
  insertCashParty,
  lockNextCashPartyId,
} from './cash-party.repository'
import type { CashParty } from './cash-party.types'

// Business rules for cash parties. Throws AppError for expected failures (shown to the user).

/**
 * For the "Cash received from" dropdown. Fails with the real database error, so the page
 * can tell the user the list could not be loaded instead of showing an empty dropdown.
 */
export function listCashParties() {
  return findCashParties()
}

/** Adds a party and returns it */
export function createCashParty(name: string): Promise<CashParty> {
  return transaction(async (db) => {
    // Lock first, then check for duplicates: two saves of the same name at the same time
    // are serialised, so the second one sees the first and is rejected.
    const id = await lockNextCashPartyId(db)

    const existing = await findCashPartyByName(name, db)
    if (existing) {
      // Show the name as stored, which may differ in case from what was typed
      throw conflictError(`Party "${existing.name}" already exists. Select it from the list.`, {
        partyName: 'This party already exists.',
      })
    }

    const party: CashParty = { id, name }
    await insertCashParty(party, db)
    return party
  })
}

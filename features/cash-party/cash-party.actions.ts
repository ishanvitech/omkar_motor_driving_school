'use server'

import { actionSuccess, type ActionResult } from '@/lib/actions/action-result'
import { runAction } from '@/lib/actions/run-action'
import { createCashPartySchema } from './cash-party.schema'
import { createCashParty } from './cash-party.service'
import type { CashParty } from './cash-party.types'

// Server Actions for cash parties — called from the Received Cash page.

/** Returns the new party so the page can add it to the dropdown and select it */
export async function addCashParty(input: unknown): Promise<ActionResult<CashParty>> {
  return runAction(input, { name: 'cashParty.create', schema: createCashPartySchema }, async ({ partyName }) => {
    const party = await createCashParty(partyName)
    return actionSuccess(`Party "${party.name}" added successfully.`, party)
  })
}

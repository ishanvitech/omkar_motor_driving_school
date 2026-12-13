import * as yup from 'yup'
import { requiredText } from '@/lib/validation'

// Shared by the Add New Party dialog (client) and the addCashParty action (server),
// so both sides apply exactly the same rules.

/** Matches `cashfrommaster.cashreceivedfrom VARCHAR(150)` */
export const CASH_PARTY_NAME_MAX_LENGTH = 150

export const createCashPartySchema = yup.object({
  partyName: requiredText('Party name')
    // "  Vishal   Traders " → "Vishal Traders", so spacing differences don't create duplicates
    .transform((value: unknown) => (typeof value === 'string' ? value.replace(/\s+/g, ' ') : value))
    .min(2, 'Party name must be at least 2 characters.')
    .max(CASH_PARTY_NAME_MAX_LENGTH, `Party name must be ${CASH_PARTY_NAME_MAX_LENGTH} characters or fewer.`)
    // e.g. "Vishal", "Shree Ganesh Motors & Co.", "D'Souza (Pune)"
    .matches(/^[\p{L}\p{N}][\p{L}\p{N} .,&()'/-]*$/u, {
      message: "Party name can only contain letters, numbers, spaces and . , & ( ) ' / -",
      excludeEmptyString: true,
    }),
})

export type CreateCashPartyInput = yup.InferType<typeof createCashPartySchema>

import * as yup from 'yup'
import { requiredAmount, requiredText } from '@/lib/validation'
import { withRecordId } from '@/lib/masters/named-master.schema'
import { WORK_OF_OPTIONS, type WorkOf } from './type-of-work.constants'

// Shared by the Add Type Of Work form (client) and the addTypeOfWork action (server),
// so both sides apply exactly the same rules.

/** Matches `typeofwork.TypeOfWork VARCHAR(100)` */
export const WORK_NAME_MAX_LENGTH = 100

/**
 * Sanity limit, far above today's highest fee (₹4,000), to catch typos like an extra zero
 * or two. The column itself (DECIMAL(18,2)) allows much more.
 */
export const FEES_MAX = 999_999.99

export const createTypeOfWorkSchema = yup.object({
  workName: requiredText('Work name')
    // "  TAXI   BADGE " → "TAXI BADGE", so spacing differences don't create duplicates
    .transform((value: unknown) => (typeof value === 'string' ? value.replace(/\s+/g, ' ') : value))
    .min(2, 'Work name must be at least 2 characters.')
    .max(WORK_NAME_MAX_LENGTH, `Work name must be ${WORK_NAME_MAX_LENGTH} characters or fewer.`)
    // The characters existing names use, e.g. "P.BUS TO(SC-21+)", "M/CYCLE TRANSFER"
    .matches(/^[\p{L}\p{N}][\p{L}\p{N} .,&()/+-]*$/u, {
      message: 'Work name can only contain letters, numbers, spaces and . , & ( ) / + -',
      excludeEmptyString: true,
    }),
  fees: requiredAmount('Fees')
    // An empty input means "not entered" (→ "Fees is required."), not "not a number"
    .transform((value: number, original: unknown) =>
      typeof original === 'string' && original.trim() === '' ? undefined : value,
    )
    .max(FEES_MAX, `Fees cannot be more than ₹${FEES_MAX.toLocaleString('en-IN')}.`)
    // DECIMAL(18,2): paise at most
    .test('two-decimals', 'Fees can have at most 2 decimal places.', (value) =>
      value === undefined ? true : Math.abs(Math.round(value * 100) - value * 100) < 1e-6,
    ),
  workOf: yup
    .mixed<WorkOf>()
    .oneOf(WORK_OF_OPTIONS, 'Select student or vehicle.')
    .required('Work of is required.'),
})

export type CreateTypeOfWorkInput = yup.InferType<typeof createTypeOfWorkSchema>

export const updateTypeOfWorkSchema = withRecordId(createTypeOfWorkSchema)

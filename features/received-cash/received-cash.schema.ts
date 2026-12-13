import * as yup from 'yup'
import { recordId, requiredAmount, requiredPastDate, requiredPastIsoDate, requiredText } from '@/lib/validation'

// Shared by the Received Cash form (client) and the saveReceivedCash action (server).

/** `cashinward.TypeOfWork` is VARCHAR(300) */
export const RECEIVED_CASH_WORK_MAX_LENGTH = 300
/** The amount columns are DECIMAL(18,2); this keeps a mistyped amount (an extra zero or two) out */
export const RECEIVED_CASH_MAX_AMOUNT = 99_99_99_999

const amount = requiredAmount('Amount')
  .moreThan(0, 'Amount must be more than 0.')
  .max(RECEIVED_CASH_MAX_AMOUNT, 'Amount is too large.')
  .test('paise', 'Amount can have at most 2 decimal places.', (value) =>
    // With a tolerance, so float error (10.3 * 100 = 1030.0000000000001) doesn't reject a valid amount
    value === undefined || Math.abs(value * 100 - Math.round(value * 100)) < 1e-6,
  )

const typeOfWork = requiredText('Type of work').max(
  RECEIVED_CASH_WORK_MAX_LENGTH,
  `Type of work can be at most ${RECEIVED_CASH_WORK_MAX_LENGTH} characters.`,
)

/** Received Cash form (client): the dropdowns hold string ids, the date a Dayjs */
export const receivedCashFormSchema = yup.object({
  receivedFrom: requiredText('Cash received from'),
  cashType: requiredText('Cash type'),
  receivedDate: requiredPastDate('Cash received date'),
  amount,
  typeOfWork,
})

/** A dropdown's id. It sends '' when nothing is chosen: that is "required", not "invalid". */
const selectedId = (label: string) =>
  recordId(label.toLowerCase())
    .transform((value, original) => (original === '' ? undefined : value))
    .required(`${label} is required.`)

/** saveReceivedCash action (server): `cashfrommaster.id`, `inwardtypemaster.InwardTypeID`, date 'YYYY-MM-DD' */
export const saveReceivedCashSchema = yup.object({
  receivedFrom: selectedId('Cash received from'),
  cashType: selectedId('Cash type'),
  receivedDate: requiredPastIsoDate('Cash received date'),
  amount,
  typeOfWork,
})

export type SaveReceivedCashInput = yup.InferType<typeof saveReceivedCashSchema>

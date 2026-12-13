import * as yup from 'yup'
import { recordId, requiredAmount, requiredPastIsoDate } from '@/lib/validation'

// Receipt From Student rules. The form checks the same paid amount (plus "not more than the balance"
// against the loaded figures); the received date is a Dayjs in the form and 'YYYY-MM-DD' on the wire.

const inwardId = () => recordId('inward ID').required('Enter an inward ID.')

/** inwarddetails.PaidAmount is DECIMAL(18,2); a receipt is for some money */
export const receiptPaidAmount = () => requiredAmount('Paid amount').moreThan(0, 'Paid amount must be more than 0.')

/** Loading a student's fees by inward ID */
export const studentAccountSchema = yup.object({ inwardId: inwardId() })

/** The Save button */
export const createStudentReceiptSchema = yup.object({
  inwardId: inwardId(),
  receivedOn: requiredPastIsoDate('Received date'),
  paidAmount: receiptPaidAmount(),
})

export type CreateStudentReceiptInput = yup.InferType<typeof createStudentReceiptSchema>

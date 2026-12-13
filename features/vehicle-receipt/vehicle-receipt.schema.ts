import * as yup from 'yup'
import { requiredPastIsoDate } from '@/lib/validation'
import { receiptPaidAmount } from '@/features/student-receipt/student-receipt.schema'
import { vehicleInwardId } from '@/features/vehicle-entry/vehicle-entry.schema'

// Receipt From Vehicle rules: the same as a student's receipt. The form also checks the paid amount
// against the loaded balance; the received date is 'YYYY-MM-DD' on the wire.

export const createVehicleReceiptSchema = yup.object({
  inwardId: vehicleInwardId(),
  receivedOn: requiredPastIsoDate('Received date'),
  paidAmount: receiptPaidAmount(),
})

export type CreateVehicleReceiptInput = yup.InferType<typeof createVehicleReceiptSchema>

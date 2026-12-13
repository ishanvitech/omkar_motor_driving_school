import * as yup from 'yup'
import { requiredPastIsoDate, requiredText } from '@/lib/validation'
import { vehicleInwardId } from '@/features/vehicle-entry/vehicle-entry.schema'

// Vehicle Issue rules, shared by the form and the action. The date is 'YYYY-MM-DD' on the wire.

/** cashinward.Issuedto is VARCHAR(50) */
export const ISSUED_TO_MAX_LENGTH = 50

export const issuedTo = () =>
  requiredText('Issued to')
    .transform((value: string) => value.replace(/\s+/g, ' '))
    .max(ISSUED_TO_MAX_LENGTH, `Issued to can be at most ${ISSUED_TO_MAX_LENGTH} characters.`)

export const issueVehicleSchema = yup.object({
  inwardId: vehicleInwardId(),
  issuedTo: issuedTo(),
  issuedOn: requiredPastIsoDate('Issue date'),
})

export type IssueVehicleInput = yup.InferType<typeof issueVehicleSchema>

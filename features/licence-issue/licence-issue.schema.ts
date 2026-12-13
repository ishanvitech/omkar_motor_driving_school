import * as yup from 'yup'
import { recordId, requiredPastIsoDate } from '@/lib/validation'
import { studentInwardId } from '@/features/licence-entry/licence-entry.schema'

// Licence Issue rules, shared by the form and the action. The date is 'YYYY-MM-DD' on the wire.

export const licenceIssueStudentSchema = yup.object({ inwardId: studentInwardId() })

export const issueLicenceSchema = yup.object({
  inwardId: studentInwardId(),
  licenceId: recordId('licence').required('Select the licence to issue.'),
  issuedOn: requiredPastIsoDate('Issue date'),
})

export type IssueLicenceInput = yup.InferType<typeof issueLicenceSchema>

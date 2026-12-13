import dayjs from 'dayjs'
import * as yup from 'yup'
import { optionalIsoDate, recordId, requiredPastIsoDate, requiredText } from '@/lib/validation'
import { LICENCE_TYPE_IDS } from './licence-entry.constants'

// Licence Entry rules, shared by the form and the action. Dates are 'YYYY-MM-DD' on the wire.

/** studenttransaction.licno is VARCHAR(50) */
export const LICENCE_NO_MAX_LENGTH = 50
/** studenttransaction.class is VARCHAR(250); the classes are stored comma separated */
export const LICENCE_CLASSES_MAX_LENGTH = 250

export const studentInwardId = () => recordId('inward ID').required('Enter an inward ID.')

/** Loading the student after an inward ID is typed */
export const licenceStudentSchema = yup.object({ inwardId: studentInwardId() })

export const licenceTypeId = () =>
  yup
    .number()
    .typeError('Select a licence type.')
    .required('Select a licence type.')
    .oneOf(LICENCE_TYPE_IDS, 'Select a licence type.')

export const saveLicenceEntrySchema = yup.object({
  inwardId: studentInwardId(),
  licenceTypeId: licenceTypeId(),
  entryDate: requiredPastIsoDate('Date of entry'),
  licenceNo: requiredText('Licence no.').max(LICENCE_NO_MAX_LENGTH, `Licence no. can be at most ${LICENCE_NO_MAX_LENGTH} characters.`),
  classes: yup
    .array(yup.string().trim().required())
    .default([])
    .test('length', 'Too many classes selected.', (value) => (value ?? []).join(',').length <= LICENCE_CLASSES_MAX_LENGTH),
  issueDate: optionalIsoDate('Issue date').required('Issue date is required.'),
  expiryDate: optionalIsoDate('Expiry date')
    .required('Expiry date is required.')
    .test('not-before-issue', 'Expiry date cannot be before issue date.', function (value) {
      const { issueDate } = this.parent as { issueDate?: string }
      return !value || !issueDate || !dayjs(value).isBefore(issueDate, 'day')
    }),
})

export type SaveLicenceEntryInput = yup.InferType<typeof saveLicenceEntrySchema>

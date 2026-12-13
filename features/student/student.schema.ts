import dayjs from 'dayjs'
import * as yup from 'yup'
import { optionalText, recordId, requiredText } from '@/lib/validation'

// Search Student rules. The page validates firstName/middleName/lastName with these too;
// the birth date is a Dayjs in the form and 'YYYY-MM-DD' on the wire.

/** student.traineefirstname / traineemiddlename / traineelasttname are VARCHAR(100) */
const NAME_MAX = 100

const name = () => optionalText().max(NAME_MAX, 'Name is too long.')

export const studentNameFields = {
  firstName: requiredText('First name').max(NAME_MAX, 'Name is too long.'),
  middleName: name(),
  lastName: name(),
}

/** Loading the middle / last name dropdowns for a chosen first (and middle) name */
export const studentNameOptionsSchema = yup.object({
  firstName: studentNameFields.firstName,
  middleName: name(),
})

/** The Search button */
export const searchStudentsSchema = yup.object({
  ...studentNameFields,
  birthDate: optionalText()
    .nullable()
    .matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'Enter a valid birth date.', excludeEmptyString: true }),
})

export type SearchStudentsInput = yup.InferType<typeof searchStudentsSchema>

// ── Students table (Student Registration page) ──

export const STUDENT_PAGE_SIZES = [10, 25, 50, 100]
export const STUDENT_SEARCH_MAX_LENGTH = 100

/** A page of the students table: what's searched for, and which page */
export const studentListSchema = yup.object({
  search: yup.string().trim().max(STUDENT_SEARCH_MAX_LENGTH, 'Search text is too long.').default(''),
  pageIndex: yup.number().integer().min(0).required(),
  pageSize: yup.number().oneOf(STUDENT_PAGE_SIZES).required(),
})

/** Opening a student by the inward ID typed on the Student Registration form */
export const studentLookupSchema = yup.object({
  inwardId: recordId('inward ID').required('Inward ID is required.'),
})

// ── Saving a student (Student Registration add and edit) ──
// Lengths are the columns' (student, studentenrolldetails, cashinward). Dates are 'YYYY-MM-DD' on the
// wire. The rules follow the old StudentRegistration.aspx IsChecked().

export const STUDENT_LIMITS = {
  name: 100,
  relation: 100,
  address: 300,
  email: 70,
  bloodGroup: 10,
  identificationMark: 150,
  qualification: 150,
  licenceNo: 50,
  previousLicenceClass: 50,
  /** studentenrolldetails.classofvehical and cashinward.TypeOfWork */
  classes: 300,
  otherClass: 100,
  acceptedBy: 100,
  /** DECIMAL(18,2) */
  amount: 9_999_999_999_999_999.99,
} as const

/** The old system refused anyone younger than this */
export const MIN_STUDENT_AGE = 16
export const STUDENT_LICENCE_TYPES = ['Transport', 'Non Transport'] as const

const max = (label: string, length: number) => optionalText().max(length, `${label} can be at most ${length} characters.`)
const isoDate = (label: string) =>
  optionalText()
    .nullable()
    .default(null)
    .test('valid-date', `Enter a valid ${label.toLowerCase()}.`, (value) => !value || dayjs(value).format('YYYY-MM-DD') === value)
const pastIsoDate = (label: string) =>
  isoDate(label).test('not-in-future', `${label} cannot be in the future.`, (value) => !value || !dayjs(value).isAfter(dayjs(), 'day'))
const notBeforeIso = (startField: string) =>
  function (this: yup.TestContext, value: string | null | undefined) {
    const start = this.parent[startField] as string | null | undefined
    return !value || !start || !dayjs(value).isBefore(start, 'day')
  }
const amount = (label: string) =>
  yup
    .number()
    .typeError(`${label} must be a number.`)
    .required(`${label} is required.`)
    .min(0, `${label} cannot be negative.`)
    .max(STUDENT_LIMITS.amount, `${label} is too large.`)
    .test('two-decimals', `${label} can have at most 2 decimal places.`, (value) => value === undefined || Math.abs(value * 100 - Math.round(value * 100)) < 1e-6)

export const saveStudentSchema = yup.object({
  enrollmentDate: pastIsoDate('Date of enrollment').required('Date of enrollment is required.'),
  rdlDdl: yup.boolean().default(false),
  firstName: requiredText('First name').max(STUDENT_LIMITS.name, 'Name is too long.'),
  middleName: requiredText('Middle name').max(STUDENT_LIMITS.name, 'Name is too long.'),
  lastName: requiredText('Last name').max(STUDENT_LIMITS.name, 'Name is too long.'),
  relation: max('Relation', STUDENT_LIMITS.relation).default(''),
  // Stored as a number (BIGINT); spaces, dashes and a leading + are dropped
  mobileNo: requiredText('Mobile no.')
    .matches(/^\+?(?:[\s-]*\d){10,15}$/, 'Enter a valid phone number.')
    .transform((value: string) => value.replace(/\D/g, '')),
  birthDate: pastIsoDate('Date of birth')
    .required('Date of birth is required.')
    .test('min-age', `The student must be at least ${MIN_STUDENT_AGE} years old.`, function (value) {
      const { enrollmentDate } = this.parent as { enrollmentDate?: string | null }
      return !value || dayjs(enrollmentDate ?? undefined).diff(value, 'year') >= MIN_STUDENT_AGE
    }),
  permanentAddress: requiredText('Permanent address').max(STUDENT_LIMITS.address, `Address can be at most ${STUDENT_LIMITS.address} characters.`),
  temporaryAddress: max('Address', STUDENT_LIMITS.address).default(''),
  email: optionalText().email('Enter a valid email address.').max(STUDENT_LIMITS.email, `Email can be at most ${STUDENT_LIMITS.email} characters.`).default(''),
  bloodGroup: max('Blood group', STUDENT_LIMITS.bloodGroup).default(''),
  identificationMark: max('Identification mark', STUDENT_LIMITS.identificationMark).default(''),
  qualification: max('Qualification', STUDENT_LIMITS.qualification).default(''),
  hasPreviousLicence: yup.string().oneOf(['Yes', 'No'], 'Choose Yes or No.').required('Choose Yes or No.'),
  previousLicenceClass: max('Previous licence class', STUDENT_LIMITS.previousLicenceClass)
    .default('')
    .when('hasPreviousLicence', { is: 'Yes', then: (schema) => schema.required('Previous licence class is required.') }),
  previousLicenceNo: max('Previous licence no.', STUDENT_LIMITS.licenceNo)
    .default('')
    .when('hasPreviousLicence', { is: 'Yes', then: (schema) => schema.required('Previous licence no. is required.') }),
  previousLicenceIssuedOn: pastIsoDate('Issue date').when('hasPreviousLicence', {
    is: 'Yes',
    then: (schema) => schema.required('Issue date is required.'),
  }),
  previousLicenceExpiresOn: isoDate('Expiry date')
    .test('not-before', 'Expiry date cannot be before the issue date.', notBeforeIso('previousLicenceIssuedOn'))
    .when('hasPreviousLicence', { is: 'Yes', then: (schema) => schema.required('Expiry date is required.') }),
  learningLicenceNo: max('Learning licence no.', STUDENT_LIMITS.licenceNo).default(''),
  // A learning licence no. needs both its dates
  learningLicenceIssuedOn: pastIsoDate('Issue date').when('learningLicenceNo', {
    is: (value: string | undefined) => Boolean(value?.trim()),
    then: (schema) => schema.required('Issue date is required.'),
  }),
  learningLicenceExpiresOn: isoDate('Expiry date')
    .test('not-before', 'Expiry date cannot be before the issue date.', notBeforeIso('learningLicenceIssuedOn'))
    .when('learningLicenceNo', {
      is: (value: string | undefined) => Boolean(value?.trim()),
      then: (schema) => schema.required('Expiry date is required.'),
    }),
  totalAmount: amount('Total amount'),
  paidAmount: amount('Paid amount').test('not-more-than-total', 'Paid amount cannot be more than the total amount.', function (paid) {
    const total = (this.parent as { totalAmount?: number }).totalAmount
    return paid === undefined || total === undefined || paid <= total
  }),
  classes: yup
    .array(yup.string().trim().required())
    .default([])
    .test('length', 'Too many classes selected.', (value) => (value ?? []).join(',').length <= STUDENT_LIMITS.classes)
    .test('one-class', 'Select at least one class of vehicle.', function (classes) {
      const { otherClass } = this.parent as { otherClass?: string }
      return Boolean(classes?.length) || Boolean(otherClass?.trim())
    }),
  otherClass: max('Other class', STUDENT_LIMITS.otherClass).default(''),
  licenceType: yup.string().oneOf(['', ...STUDENT_LICENCE_TYPES], 'Choose Transport or Non Transport.').default(''),
  acceptedBy: max('Accepted by', STUDENT_LIMITS.acceptedBy).default(''),
})

export type SaveStudentInput = yup.InferType<typeof saveStudentSchema>

/** Edit: the same fields for the student with this inward ID (the paid amount isn't changed here) */
export const updateStudentSchema = saveStudentSchema.shape({
  inwardId: recordId('inward ID').required('Inward ID is required.'),
})

export type UpdateStudentInput = yup.InferType<typeof updateStudentSchema>

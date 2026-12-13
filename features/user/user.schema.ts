import dayjs from 'dayjs'
import * as yup from 'yup'
import {
  optionalEmail,
  optionalPastDate,
  optionalPhone,
  optionalText,
  requiredPhone,
  requiredText,
} from '@/lib/validation'
import { PASSWORD_MAX_LENGTH, PASSWORD_MIN_LENGTH, USER_FIELD_MAX_LENGTH as MAX } from './user.constants'

// Rules for Add User. The fields shared by the form (client) and the addUser action (server)
// are defined once below; only the birth date differs (a Dayjs in the form, 'YYYY-MM-DD' on the wire).

const collapseSpaces = (value: unknown) => (typeof value === 'string' ? value.replace(/\s+/g, ' ') : value)

const personName = (label: string) =>
  requiredText(label)
    .transform(collapseSpaces)
    .max(MAX.name, `${label} must be ${MAX.name} characters or fewer.`)
    // e.g. "DIPAK", "M.", "D'Souza", "Patil-Deshmukh"
    .matches(/^[\p{L}][\p{L} .'-]*$/u, {
      message: `${label} can only contain letters, spaces and . ' -`,
      excludeEmptyString: true,
    })

const sharedFields = {
  userName: requiredText('User name')
    .min(2, 'User name must be at least 2 characters.')
    .max(MAX.userName, `User name must be ${MAX.userName} characters or fewer.`)
    .matches(/^[A-Za-z0-9._-]+$/, {
      message: 'User name can only contain letters, numbers and . _ - (no spaces).',
      excludeEmptyString: true,
    }),
  password: yup
    .string()
    .required('Password is required.')
    .min(PASSWORD_MIN_LENGTH, `Password must be at least ${PASSWORD_MIN_LENGTH} characters.`)
    .max(PASSWORD_MAX_LENGTH, `Password must be ${PASSWORD_MAX_LENGTH} characters or fewer.`),
  firstName: personName('First name'),
  middleName: personName('Middle name'),
  lastName: personName('Last name'),
  email: optionalEmail().max(MAX.email, `Email must be ${MAX.email} characters or fewer.`),
  address: requiredText('Address').max(MAX.address, `Address must be ${MAX.address} characters or fewer.`),
  mobileNo: requiredPhone('Mobile no'),
  officePhoneNo: optionalPhone(),
  homePhoneNo: optionalPhone(),
  isActive: yup.boolean().default(true),
}

/** Add User form (client): adds the password confirmation and a Dayjs birth date */
export const addUserFormSchema = yup.object({
  ...sharedFields,
  confirmPassword: yup
    .string()
    .required('Confirm password is required.')
    .oneOf([yup.ref('password')], 'Passwords do not match.'),
  birthDate: optionalPastDate(),
  branch: requiredText('Branch'),
})

/** addUser action (server) */
export const createUserSchema = yup.object({
  ...sharedFields,
  birthDate: optionalText()
    .nullable()
    // Round-trip check rejects both bad formats and impossible dates like 2026-02-30
    .test('valid-date', 'Enter a valid birth date.', (value) => !value || dayjs(value).format('YYYY-MM-DD') === value)
    .test('not-in-future', 'Birth date cannot be in the future.', (value) => !value || !dayjs(value).isAfter(dayjs(), 'day')),
  branchId: yup.number().typeError('Select a branch.').integer().positive().required('Select a branch.'),
})

export type CreateUserInput = yup.InferType<typeof createUserSchema>

/** "+91 98765-43210" → "919876543210"; empty → null */
export const phoneDigits = (value: string | undefined | null) => value?.replace(/\D/g, '') || null

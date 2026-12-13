import dayjs, { type Dayjs } from 'dayjs'
import * as yup from 'yup'

// Shared Yup field schemas for the Formik forms.
// Formik passes empty strings to Yup as undefined, so optional fields need no special handling.

export const optionalText = () => yup.string().trim()

export const requiredText = (label: string) =>
  optionalText().required(`${label} is required.`)

export const optionalEmail = () => optionalText().email('Enter a valid email address.')

/** 10 to 15 digits, allowing spaces, dashes and a leading + */
export const optionalPhone = () =>
  optionalText().matches(/^\+?(?:[\s-]*\d){10,15}$/, {
    message: 'Enter a valid phone number.',
    excludeEmptyString: true,
  })

export const requiredPhone = (label: string) => optionalPhone().required(`${label} is required.`)

export const optionalAmount = (label: string) =>
  yup
    .number()
    .typeError(`${label} must be a number.`)
    .min(0, `${label} cannot be negative.`)

export const requiredAmount = (label: string) =>
  optionalAmount(label).required(`${label} is required.`)

export const optionalDate = () =>
  yup
    .mixed<Dayjs>()
    .nullable()
    .test('valid-date', 'Enter a valid date.', (value) => !value || value.isValid())

export const requiredDate = (label: string) => optionalDate().required(`${label} is required.`)

const notInFuture = (value: Dayjs | null | undefined) =>
  !value || !value.isValid() || !value.isAfter(dayjs(), 'day')

export const optionalPastDate = () =>
  optionalDate().test('not-in-future', 'Date cannot be in the future.', notInFuture)

export const requiredPastDate = (label: string) =>
  requiredDate(label).test('not-in-future', 'Date cannot be in the future.', notInFuture)

// Server Actions receive dates as 'YYYY-MM-DD' strings (a Dayjs doesn't survive the trip).
// The round-trip check rejects both bad formats and impossible dates like 2026-02-30.

/** A 'YYYY-MM-DD' date, or empty */
export const optionalIsoDate = (label: string) =>
  optionalText()
    .nullable()
    .test('valid-date', `Enter a valid ${label.toLowerCase()}.`, (value) => !value || dayjs(value).format('YYYY-MM-DD') === value)

/** A 'YYYY-MM-DD' date that is not in the future, or empty */
export const optionalPastIsoDate = (label: string) =>
  optionalIsoDate(label)
    .test('not-in-future', `${label} cannot be in the future.`, (value) => !value || !dayjs(value).isAfter(dayjs(), 'day'))

export const requiredPastIsoDate = (label: string) => optionalPastIsoDate(label).required(`${label} is required.`)

/** A record id such as an inward ID: a whole number above 0 */
export const recordId = (label: string) =>
  yup
    .number()
    .typeError(`Enter a valid ${label}.`)
    .integer(`Enter a valid ${label}.`)
    .positive(`Enter a valid ${label}.`)

/** Fails when this date is earlier than the date in `startField` of the same form */
export function notBefore<S extends yup.MixedSchema<Dayjs | null | undefined>>(
  schema: S,
  startField: string,
  message: string,
) {
  return schema.test('not-before', message, function (value) {
    const start = this.parent[startField] as Dayjs | null | undefined
    return !value || !start || !value.isValid() || !start.isValid() || !value.isBefore(start, 'day')
  })
}

/** From/to date range used by the report pages */
export const dateRangeSchema = yup.object({
  fromDate: requiredDate('From date'),
  toDate: notBefore(requiredDate('To date'), 'fromDate', 'To date cannot be before from date.'),
})

export const emptyDateRange: { fromDate: Dayjs | null; toDate: Dayjs | null } = {
  fromDate: null,
  toDate: null,
}

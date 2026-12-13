import * as yup from 'yup'
import {
  notBefore,
  optionalDate,
  optionalIsoDate,
  optionalPastDate,
  optionalPastIsoDate,
  optionalPhone,
  optionalText,
  requiredText,
} from '@/lib/validation'
import type { VehicleFields } from './vehicle.types'

// Vehicle Master rules, used by the page and by the actions.
// A vehicle no. is stored as "<series>-<number>": "MH14KA-4884".

export const VEHICLE_SERIES_MAX_LENGTH = 10
export const VEHICLE_NUMBER_MAX_LENGTH = 4

/** "MH14KA": letters and digits, stored in capitals */
export const vehicleSeries = () =>
  requiredText('Vehicle no. series')
    .transform((value?: string) => value?.toUpperCase())
    .max(VEHICLE_SERIES_MAX_LENGTH, `Series can be at most ${VEHICLE_SERIES_MAX_LENGTH} characters.`)
    .matches(/^[A-Z0-9]+$/, 'Series can only have letters and digits.')

/** "4884": digits only */
export const vehicleNumber = () =>
  requiredText('Vehicle no.').matches(
    new RegExp(`^\\d{1,${VEHICLE_NUMBER_MAX_LENGTH}}$`),
    `Vehicle no. must be 1 to ${VEHICLE_NUMBER_MAX_LENGTH} digits.`,
  )

/** Loading a saved vehicle when its number is entered */
export const vehicleLookupSchema = yup.object({
  series: vehicleSeries(),
  number: vehicleNumber(),
})

export const VEHICLE_SEARCH_MAX_LENGTH = 100
export const VEHICLE_PAGE_SIZES = [10, 25, 50, 100]

/** A page of the vehicles table: what's searched for, and which page */
export const vehicleListSchema = yup.object({
  search: yup.string().trim().max(VEHICLE_SEARCH_MAX_LENGTH, 'Search text is too long.').default(''),
  pageIndex: yup.number().integer().min(0).required(),
  pageSize: yup.number().oneOf(VEHICLE_PAGE_SIZES).required(),
})

/** Select owner on Add Vehicle: fewer letters would match too many owners */
export const OWNER_SEARCH_MIN_LENGTH = 2

export const vehicleOwnerSearchSchema = yup.object({
  search: requiredText('Owner name or mobile no.')
    .min(OWNER_SEARCH_MIN_LENGTH, `Type at least ${OWNER_SEARCH_MIN_LENGTH} letters.`)
    .max(VEHICLE_SEARCH_MAX_LENGTH, 'Search text is too long.'),
})

// ── Saving ──
// The form holds dates as Dayjs; on the wire they are 'YYYY-MM-DD' strings. The text rules and the
// lists of dates are shared, so the form and the actions apply the same rules.

const collapseSpaces = (value: unknown) => (typeof value === 'string' ? value.replace(/\s+/g, ' ') : value)

const text = (max: number) =>
  optionalText().transform(collapseSpaces).max(max, `Must be ${max} characters or fewer.`)
const required = (label: string, max: number) =>
  requiredText(label).transform(collapseSpaces).max(max, `${label} must be ${max} characters or fewer.`)

/** Maximum lengths are the columns' */
const textFields = {
  vehicleClass: text(50),
  ownerFirstName: required('Owner first name', 100),
  ownerMiddleName: required('Owner middle name', 100),
  ownerLastName: required('Owner last name', 100),
  // Spaces aren't collapsed: an address may have line breaks
  address: requiredText('Address').max(300, 'Address must be 300 characters or fewer.'),
  mobileNo: optionalPhone(),
  make: text(50),
  model: text(50),
  engineNo: text(50),
  chassisNo: text(50),
  region: text(50),
  bodyType: text(50),
  seatingCapacity: text(50),
  rrCbr: text(50),
  rlw: text(50),
  uw: text(50),
  lc: text(50),
  transferOwner: text(150),
  transferSonOf: text(50),
  transferAddress: text(300),
  transferPhone: optionalPhone(),
  // A taxmaster id, as text
  tax: optionalText().matches(/^\d*$/, 'Select a tax type.'),
  taxReceiptNo: text(100),
  insuranceCompany: text(100),
  policyNo: text(50),
  regionalPermitNo: text(50),
  nationalPermitNo: text(50),
  professionalTaxReceiptNo: text(100),
  environmentalTaxReceiptNo: text(100),
  speedGovernorNo: text(100),
  speedGovernorCompany: text(100),
  sealNo: text(100),
  nocFromState: text(150),
  nocFrom: text(150),
  nocIssuedTo: text(150),
  nocToState: text(150),
}

/** Dates that may not be in the future */
const PAST_DATES = ['birthDate', 'registrationDate', 'arrivedDate', 'taxDate'] as const

/** From / to dates: the second may not fall before the first */
export const VEHICLE_DATE_RANGES = [
  ['taxFrom', 'taxTo'],
  ['insuranceFrom', 'insuranceTo'],
  ['regionalPermitFrom', 'regionalPermitTo'],
  ['nationalPermitFrom', 'nationalPermitTo'],
  ['fitnessFrom', 'fitnessTo'],
  ['pucFrom', 'pucTo'],
  ['professionalTaxFrom', 'professionalTaxTo'],
  ['environmentalTaxFrom', 'environmentalTaxTo'],
] as const

const RANGE_MESSAGE = 'To date cannot be before the from date.'

/** Both ends of a range must be sent together for this to compare them */
const isoNotBefore = (startField: string) =>
  optionalIsoDate('date').test('not-before', RANGE_MESSAGE, function (value) {
    const start = this.parent[startField] as string | null | undefined
    // 'YYYY-MM-DD' sorts by date
    return !value || !start || value >= start
  })

type Fields = Record<string, yup.AnySchema>
const fromPairs = (pairs: (readonly [string, yup.AnySchema])[]): Fields => Object.fromEntries(pairs)

const formFields: Fields = {
  ...textFields,
  ...fromPairs(PAST_DATES.map((name) => [name, optionalPastDate()] as const)),
  ...fromPairs(
    VEHICLE_DATE_RANGES.flatMap(([from, to]) => [
      [from, optionalDate()] as const,
      [to, notBefore(optionalDate(), from, RANGE_MESSAGE)] as const,
    ]),
  ),
  speedGovernorDate: optionalDate(),
}

const actionFields: Fields = {
  ...textFields,
  ...fromPairs(PAST_DATES.map((name) => [name, optionalPastIsoDate('Date')] as const)),
  ...fromPairs(
    VEHICLE_DATE_RANGES.flatMap(([from, to]) => [
      [from, optionalIsoDate('date')] as const,
      [to, isoNotBefore(from)] as const,
    ]),
  ),
  speedGovernorDate: optionalIsoDate('date'),
}

export const VEHICLE_FIELDS = Object.keys(actionFields) as (keyof VehicleFields)[]

/** Only the rules of `names`, so a saved vehicle's old values don't block changing something else */
const only = (fields: Fields, names: readonly string[]) =>
  fromPairs(names.filter((name) => Object.hasOwn(fields, name)).map((name) => [name, fields[name]] as const))

/** Adding a vehicle (form) */
export const addVehicleFormSchema = yup.object({
  vehicleNoPrefix: vehicleSeries(),
  vehicleNo: vehicleNumber(),
  ...formFields,
})

/** Changing a vehicle (form): checks the changed fields */
export const editVehicleFormSchema = (changed: readonly string[]) => yup.object(only(formFields, changed))

/** addVehicle action (server) */
export const addVehicleSchema = yup.object({
  vehicleNoPrefix: vehicleSeries(),
  vehicleNo: vehicleNumber(),
  ...actionFields,
})

/** updateVehicle action (server): the stored vehicle no. and only the fields to change */
export const updateVehicleSchema = (input: unknown) =>
  yup.object({
    // vehicalmaster.vehicleno is VARCHAR(50); old numbers don't all follow the series-number rules
    storedVehicleNo: requiredText('Vehicle no.').max(50, 'Vehicle no. is too long.'),
    ...only(actionFields, input && typeof input === 'object' ? Object.keys(input) : []),
  })

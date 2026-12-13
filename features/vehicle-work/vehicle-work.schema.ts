import * as yup from 'yup'
import {
  optionalPastDate,
  optionalPastIsoDate,
  optionalPhone,
  optionalText,
  recordId,
  requiredAmount,
  requiredPhone,
  requiredText,
} from '@/lib/validation'

// Search Vehicle and Vehicle Daily Work rules, used by the pages and by the actions.

/** cashinward.Firstname / Middlename / Lastname are VARCHAR(100); vehicleno is VARCHAR(50) */
const NAME_MAX = 100
export const VEHICLE_NO_MAX_LENGTH = 50

const name = () => optionalText().max(NAME_MAX, 'Name is too long.')

export const vehicleSearchFields = {
  firstName: name(),
  middleName: name(),
  lastName: name(),
  vehicleNo: optionalText().max(VEHICLE_NO_MAX_LENGTH, 'Vehicle no. is too long.'),
}

/** Loading the middle / last name dropdowns for a chosen first (and middle) name */
export const vehicleOwnerNameOptionsSchema = yup.object({
  firstName: requiredText('First name').max(NAME_MAX, 'Name is too long.'),
  middleName: name(),
})

/** The Search button: a first name or a vehicle no. is needed, the rest narrows the results */
export const searchVehicleWorkSchema = yup
  .object(vehicleSearchFields)
  .test('first-name-or-vehicle-no', function (values) {
    if (values?.firstName?.trim() || values?.vehicleNo?.trim()) return true
    return this.createError({ path: 'firstName', message: 'Choose a first name or enter a vehicle no.' })
  })

export type SearchVehicleWorkInput = yup.InferType<typeof searchVehicleWorkSchema>

// ── Vehicle Daily Work (save / update one entry) ───────────────────────────────────────────────
// The form holds dates as Dayjs; on the wire they are 'YYYY-MM-DD' strings. Everything else is
// shared, so the form and the actions apply the same rules.

/** The checkboxes on the form, stored comma-separated in cashinward.TypeOfWork / Docsubmitted */
export const TYPES_OF_WORK = ['Tax', 'Insurance', 'Permit', 'Fitness', 'Transfer', 'HPA', 'HPC', 'DRC', 'TP']
export const DOCUMENTS = ['Tax Book', 'RC Book', 'Permit', 'Fitness', 'Insurance']

/** cashinward column lengths. "Other" leaves room for the ticked items in the same 300-character column. */
export const VEHICLE_WORK_MAX_LENGTH = { name: NAME_MAX, address: 300, vehicleClass: 100, other: 200 }

const collapseSpaces = (value: unknown) => (typeof value === 'string' ? value.replace(/\s+/g, ' ') : value)

const ownerName = (label: string) =>
  requiredText(label).transform(collapseSpaces).max(NAME_MAX, `${label} must be ${NAME_MAX} characters or fewer.`)

const checkedList = (allowed: string[]) =>
  yup.array(yup.string().required().oneOf(allowed, 'Unknown option.')).default([])

const sharedEntryFields = {
  vehicleNo: requiredText('Vehicle no.')
    .transform(collapseSpaces)
    .max(VEHICLE_NO_MAX_LENGTH, `Vehicle no. must be ${VEHICLE_NO_MAX_LENGTH} characters or fewer.`),
  vehicleClass: optionalText().max(VEHICLE_WORK_MAX_LENGTH.vehicleClass, 'Class is too long.'),
  firstName: ownerName('First name'),
  middleName: ownerName('Middle name'),
  lastName: ownerName('Last name'),
  phoneNo: requiredPhone('Phone no.'),
  phoneNo2: optionalPhone(),
  address: requiredText('Address').max(
    VEHICLE_WORK_MAX_LENGTH.address,
    `Address must be ${VEHICLE_WORK_MAX_LENGTH.address} characters or fewer.`,
  ),
  // `inwardtypemaster.InwardTypeID` as a string from the Select; empty means "Cash"
  cashType: optionalText().matches(/^\d*$/, 'Select a cash type.'),
  typesOfWork: checkedList(TYPES_OF_WORK),
  otherWork: optionalText()
    .transform(collapseSpaces)
    .max(VEHICLE_WORK_MAX_LENGTH.other, `Other must be ${VEHICLE_WORK_MAX_LENGTH.other} characters or fewer.`),
  documents: checkedList(DOCUMENTS),
  otherDocument: optionalText()
    .transform(collapseSpaces)
    .max(VEHICLE_WORK_MAX_LENGTH.other, `Other must be ${VEHICLE_WORK_MAX_LENGTH.other} characters or fewer.`),
  totalAmount: requiredAmount('Total amount'),
  paidAmount: requiredAmount('Paid amount').test(
    'not-more-than-total',
    'Paid amount cannot be more than the total amount.',
    function (paid) {
      const total = this.parent.totalAmount
      return typeof paid !== 'number' || typeof total !== 'number' || paid <= total
    },
  ),
}

/** Vehicle Daily Work form (client) */
export const vehicleWorkFormSchema = yup.object({
  ...sharedEntryFields,
  birthDate: optionalPastDate(),
  dateOfWork: optionalPastDate(),
})

/** saveVehicleWork action (server) */
export const saveVehicleWorkSchema = yup.object({
  ...sharedEntryFields,
  birthDate: optionalPastIsoDate('Birth date'),
  dateOfWork: optionalPastIsoDate('Date of work'),
})

const inwardId = recordId('inward ID')

/** updateVehicleWork action (server): the same fields plus the entry being changed */
export const updateVehicleWorkSchema = saveVehicleWorkSchema.shape({ inwardId: inwardId.required('Inward ID is required.') })

/** Filling the owner's details after a vehicle no. is typed */
export const lastVehicleOwnerSchema = yup.object({
  vehicleNo: requiredText('Vehicle no.').max(VEHICLE_NO_MAX_LENGTH, 'Vehicle no. is too long.'),
})

export const VEHICLE_WORK_SEARCH_MAX_LENGTH = 100
export const VEHICLE_WORK_PAGE_SIZES = [10, 25, 50, 100]

/** A page of the entries table: what's searched for, and which page */
export const vehicleWorkListSchema = yup.object({
  search: yup.string().trim().max(VEHICLE_WORK_SEARCH_MAX_LENGTH, 'Search text is too long.').default(''),
  pageIndex: yup.number().integer().min(0).required(),
  pageSize: yup.number().oneOf(VEHICLE_WORK_PAGE_SIZES).required(),
})

export type SaveVehicleWorkInput = yup.InferType<typeof saveVehicleWorkSchema>
export type UpdateVehicleWorkInput = yup.InferType<typeof updateVehicleWorkSchema>

/** "+91 98765-43210" → 919876543210; empty → null */
export const phoneNumber = (value: string | undefined | null) => {
  const digits = value?.replace(/\D/g, '')
  return digits ? Number(digits) : null
}

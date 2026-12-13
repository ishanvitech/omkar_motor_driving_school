'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'
import dayjs, { type Dayjs } from 'dayjs'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useFormik, validateYupSchema, yupToFormErrors } from 'formik'
import { ArrowLeft, Loader2, MessageSquare, Save, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { DatePicker } from '@/components/ui/date-picker'
import { Input } from '@/components/ui/input'
import { Select, type SelectOption } from '@/components/ui/select'
import { callAction } from '@/lib/actions/action-result'
import { useActionFeedback } from '@/lib/actions/use-action-feedback'
import { dateFieldProps, fieldProps } from '@/lib/form-fields'
import { addVehicle, loadVehicle, searchVehicleOwners, updateVehicle } from '@/features/vehicle/vehicle.actions'
import {
  addVehicleFormSchema,
  editVehicleFormSchema,
  OWNER_SEARCH_MIN_LENGTH,
  VEHICLE_DATE_RANGES,
  VEHICLE_FIELDS,
  VEHICLE_NUMBER_MAX_LENGTH,
  VEHICLE_SERIES_MAX_LENGTH,
  vehicleNumber,
  vehicleSeries,
} from '@/features/vehicle/vehicle.schema'
import { loadLastVehicleOwner } from '@/features/vehicle-work/vehicle-work.actions'
import type { VehicleOwner, VehicleRecord } from '@/features/vehicle/vehicle.types'
import { VEHICLE_FORM_LINKS, vehicleFormPath } from '@/features/vehicle-forms/vehicle-forms.constants'

/** A master list for a dropdown, or why it couldn't be loaded */
export interface MasterList {
  names: string[]
  error: string | null
}

/** taxmaster rows as dropdown options, or why they couldn't be loaded */
export interface TaxTypeList {
  options: SelectOption[]
  error: string | null
}

const DEFAULT_REGION = 'Dy RTO Pimpri-Chinchwad'

/** Shown under the receipt dates, which have no column to be saved in */
const NOT_STORED = 'Not stored in the database yet.'

/** The vehicles list, where Cancel and "Back" go */
const VEHICLES_PATH = '/admin/vehicleMaster'

const emptyForm = () => ({
  vehicleNoPrefix: 'MH14',
  vehicleNo: '',
  vehicleClass: '',
  ownerFirstName: '',
  ownerMiddleName: '',
  ownerLastName: '',
  birthDate: null as Dayjs | null,
  address: '',
  mobileNo: '',
  make: '',
  registrationDate: null as Dayjs | null,
  model: '',
  engineNo: '',
  chassisNo: '',
  arrivedDate: null as Dayjs | null,
  region: DEFAULT_REGION,
  bodyType: '',
  seatingCapacity: '',
  rrCbr: '',
  rlw: '',
  uw: '',
  lc: '',
  transferOwner: '',
  transferSonOf: '',
  transferAddress: '',
  transferPhone: '',
  tax: '',
  taxFrom: null as Dayjs | null,
  taxTo: null as Dayjs | null,
  taxReceiptNo: '',
  taxDate: null as Dayjs | null,
  insuranceCompany: '',
  policyNo: '',
  insuranceFrom: null as Dayjs | null,
  insuranceTo: null as Dayjs | null,
  regionalPermitNo: '',
  regionalPermitFrom: null as Dayjs | null,
  regionalPermitTo: null as Dayjs | null,
  nationalPermitNo: '',
  nationalPermitFrom: null as Dayjs | null,
  nationalPermitTo: null as Dayjs | null,
  fitnessFrom: null as Dayjs | null,
  fitnessTo: null as Dayjs | null,
  pucFrom: null as Dayjs | null,
  pucTo: null as Dayjs | null,
  professionalTaxFrom: null as Dayjs | null,
  professionalTaxTo: null as Dayjs | null,
  professionalTaxReceiptNo: '',
  professionalTaxReceiptDate: null as Dayjs | null,
  environmentalTaxFrom: null as Dayjs | null,
  environmentalTaxTo: null as Dayjs | null,
  environmentalTaxReceiptNo: '',
  environmentalTaxReceiptDate: null as Dayjs | null,
  speedGovernorNo: '',
  speedGovernorCompany: '',
  sealNo: '',
  speedGovernorDate: null as Dayjs | null,
  nocFromState: '',
  nocFrom: '',
  nocIssuedTo: '',
  nocToState: '',
})

type FormValues = ReturnType<typeof emptyForm>
type DateField = { [K in keyof FormValues]: FormValues[K] extends Dayjs | null ? K : never }[keyof FormValues]
type FieldName = Exclude<keyof FormValues, DateField>

/** How many months each period lasts: choosing its "from" date fills in "to", the last day of it */
const PERIODS: { from: DateField; to: DateField; months: number }[] = [
  { from: 'insuranceFrom', to: 'insuranceTo', months: 12 },
  { from: 'regionalPermitFrom', to: 'regionalPermitTo', months: 60 },
  { from: 'nationalPermitFrom', to: 'nationalPermitTo', months: 12 },
  { from: 'fitnessFrom', to: 'fitnessTo', months: 12 },
  { from: 'pucFrom', to: 'pucTo', months: 6 },
  { from: 'environmentalTaxFrom', to: 'environmentalTaxTo', months: 12 },
]

/** `taxmaster` ids: one-time tax has no end date, the others last this many months */
const ONE_TIME_TAX = '1'
const TAX_MONTHS: Record<string, number> = { '2': 12, '3': 3, '4': 6 }

/** 01/04/2026 for 12 months ends on 31/03/2027 */
const periodEnd = (from: Dayjs, months: number) => from.add(months, 'month').subtract(1, 'day')

/** LC = RLW − UW; null until both are numbers, or when UW is the larger */
function loadCapacity(rlw: string, uw: string) {
  if (!rlw.trim() || !uw.trim()) return null
  const capacity = Number(rlw) - Number(uw)
  return capacity >= 0 ? String(Math.round(capacity * 100) / 100) : null
}

/** A form value as the actions take it: dates as 'YYYY-MM-DD' (an unfinished one is refused by validation) */
const toInput = (value: FormValues[keyof FormValues]) =>
  dayjs.isDayjs(value) ? value.format('YYYY-MM-DD') : value

/** The fields to save: those that differ from the saved vehicle, and the other end of a changed date range */
function changedFields(values: FormValues, saved: FormValues) {
  const changed = new Set(VEHICLE_FIELDS.filter((name) => toInput(values[name]) !== toInput(saved[name])))
  for (const [from, to] of VEHICLE_DATE_RANGES) {
    if (changed.has(from) || changed.has(to)) changed.add(from).add(to)
  }
  return [...changed]
}

const toInputs = (values: FormValues, names: readonly (keyof FormValues)[]) =>
  Object.fromEntries(names.map((name) => [name, toInput(values[name])]))

// The master tables can hold the same name twice; the name is the value, so list each once.
// A loaded vehicle can hold a name the master no longer has ("VE COMMERCIAL VEHICLE LTD"):
// it is added, so the dropdown still shows it.
const toOptions = (names: string[], current: string): SelectOption[] =>
  [...new Set([...names.map((name) => name.trim()), current].filter(Boolean))].map((name) => ({
    label: name,
    value: name,
  }))

/** The master's spelling of a stored name ("Tata" for "TATA"), or the stored name if it has none */
const matchName = (names: string[], stored: string) =>
  names.find((name) => name.trim().toLowerCase() === stored.toLowerCase())?.trim() ?? stored

const toDay = (value: string | null) => (value ? dayjs(value) : null)

/** A saved vehicle in the form. Receipt dates for professional / environmental tax aren't stored. */
function toFormValues(
  record: VehicleRecord,
  lists: VehicleFormLists,
): FormValues {
  // "MH14KA-4884"
  const dash = record.vehicleNo.lastIndexOf('-')
  return {
    ...emptyForm(),
    ...record,
    vehicleNoPrefix: record.vehicleNo.slice(0, Math.max(dash, 0)),
    vehicleNo: record.vehicleNo.slice(dash + 1),
    region: record.region,
    vehicleClass: matchName(lists.classes.names, record.vehicleClass),
    make: matchName(lists.makes.names, record.make),
    model: matchName(lists.models.names, record.model),
    bodyType: matchName(lists.bodyTypes.names, record.bodyType),
    insuranceCompany: matchName(lists.insuranceCompanies.names, record.insuranceCompany),
    birthDate: toDay(record.birthDate),
    registrationDate: toDay(record.registrationDate),
    arrivedDate: toDay(record.arrivedDate),
    taxFrom: toDay(record.taxFrom),
    taxTo: toDay(record.taxTo),
    taxDate: toDay(record.taxDate),
    insuranceFrom: toDay(record.insuranceFrom),
    insuranceTo: toDay(record.insuranceTo),
    regionalPermitFrom: toDay(record.regionalPermitFrom),
    regionalPermitTo: toDay(record.regionalPermitTo),
    nationalPermitFrom: toDay(record.nationalPermitFrom),
    nationalPermitTo: toDay(record.nationalPermitTo),
    fitnessFrom: toDay(record.fitnessFrom),
    fitnessTo: toDay(record.fitnessTo),
    pucFrom: toDay(record.pucFrom),
    pucTo: toDay(record.pucTo),
    professionalTaxFrom: toDay(record.professionalTaxFrom),
    professionalTaxTo: toDay(record.professionalTaxTo),
    environmentalTaxFrom: toDay(record.environmentalTaxFrom),
    environmentalTaxTo: toDay(record.environmentalTaxTo),
    speedGovernorDate: toDay(record.speedGovernorDate),
  }
}

/** The "+ Add new owner" choice in Select owner */
const NEW_OWNER = 'new'
/** Typing pauses this long before owners are searched, so each key press doesn't query the server */
const OWNER_SEARCH_DELAY_MS = 300

/** The owner's fields, in the form's shape */
const ownerFields = (owner: VehicleOwner) => ({
  ownerFirstName: owner.firstName,
  ownerMiddleName: owner.middleName,
  ownerLastName: owner.lastName,
  birthDate: toDay(owner.birthDate),
  address: owner.address,
  mobileNo: owner.mobileNo,
})

/** Enough to tell two owners with the same name apart */
const toOwnerOption = (owner: VehicleOwner): SelectOption => ({
  value: String(owner.id),
  // A missing middle or last name was stored as "."
  label: [owner.firstName, owner.middleName, owner.lastName].filter((name) => name && name !== '.').join(' '),
  description: [
    owner.mobileNo || 'No mobile no.',
    owner.address.replace(/\s+/g, ' '),
    `${owner.vehicles} vehicle${owner.vehicles === 1 ? '' : 's'}`,
  ]
    .filter(Boolean)
    .join(' · '),
})

/** A titled group of fields */
function Section({ title, action, children }: { title: string; action?: ReactNode; children: ReactNode }) {
  return (
    <fieldset className="rounded-xl border border-border p-4">
      <legend className="px-1 text-sm font-medium text-foreground">{title}</legend>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{children}</div>
      {action && <div className="mt-3">{action}</div>}
    </fieldset>
  )
}

/** Sends the owner a reminder; enabled once SMS sending is set up */
function SmsButton({ label }: { label: string }) {
  return (
    <Button type="button" variant="outline" disabled>
      <MessageSquare />
      {label}
    </Button>
  )
}

export interface VehicleFormLists {
  classes: MasterList
  makes: MasterList
  models: MasterList
  bodyTypes: MasterList
  insuranceCompanies: MasterList
  taxTypes: TaxTypeList
}

interface VehicleMasterFormProps extends VehicleFormLists {
  /** The vehicle to edit; left out to add a new one */
  vehicle?: VehicleRecord
  /** Ids of the printable forms that are built (editing only); the others show but can't be opened */
  availableFormIds?: string[]
}

/** Where the check for an already saved vehicle no. stands (adding only); shown under the vehicle no. */
type Lookup =
  | { state: 'idle' }
  | { state: 'loading' }
  | { state: 'saved'; vehicleNo: string }
  /** `ownerFrom`: the daily work entry the owner's details were filled from, if any */
  | { state: 'new'; vehicleNo: string; ownerFrom?: number }

export function VehicleMasterForm(props: VehicleMasterFormProps) {
  const { classes, makes, models, bodyTypes, insuranceCompanies, taxTypes, vehicle, availableFormIds = [] } = props
  const router = useRouter()
  const { handleResult } = useActionFeedback()
  const [lookup, setLookup] = useState<Lookup>({ state: 'idle' })
  // Select owner (adding only): the owners found, and the one chosen (NEW_OWNER for a new one)
  const [owners, setOwners] = useState<VehicleOwner[]>([])
  const [chosenOwner, setChosenOwner] = useState<VehicleOwner | typeof NEW_OWNER | null>(null)
  const [ownerSearch, setOwnerSearch] = useState<{ text: string; state: 'idle' | 'loading' | 'done' }>({ text: '', state: 'idle' })
  const ownerSearchTimer = useRef<ReturnType<typeof setTimeout>>(undefined)
  // Only the latest search may fill the list; an older one finishing late is ignored
  const latestOwnerSearch = useRef(0)
  // Whether an owner was chosen: then daily work must not fill in another one
  const ownerChosen = useRef(false)
  useEffect(() => () => clearTimeout(ownerSearchTimer.current), [])

  // The "SERIES-NUMBER" last looked up, so leaving the field again without changing it doesn't repeat it
  const lastLookup = useRef('')
  // What the form starts with; what differs from it is what Update saves
  const [startValues] = useState(() => (vehicle ? toFormValues(vehicle, props) : emptyForm()))

  const formik = useFormik({
    initialValues: startValues,
    validate: async (values) => {
      try {
        const schema = vehicle ? editVehicleFormSchema(changedFields(values, startValues)) : addVehicleFormSchema
        await validateYupSchema(values, schema)
        return {}
      } catch (error) {
        return yupToFormErrors<FormValues>(error)
      }
    },
    onSubmit: async (values, helpers) => {
      if (vehicle) {
        const changes = toInputs(values, changedFields(values, startValues))
        const result = await callAction(() => updateVehicle({ ...changes, storedVehicleNo: vehicle.vehicleNo }))
        if (handleResult(result, helpers)) router.push(VEHICLES_PATH)
        return
      }
      const input = toInputs(values, ['vehicleNoPrefix', 'vehicleNo', ...VEHICLE_FIELDS])
      const result = await callAction(() => addVehicle(input))
      if (handleResult(result, helpers)) {
        clearLookup()
        clearOwner()
        helpers.resetForm()
      }
    },
  })
  const unchanged = vehicle !== undefined && changedFields(formik.values, startValues).length === 0

  function clearLookup() {
    lastLookup.current = ''
    setLookup({ state: 'idle' })
  }

  function clearOwner() {
    clearTimeout(ownerSearchTimer.current)
    latestOwnerSearch.current++
    ownerChosen.current = false
    setOwners([])
    setChosenOwner(null)
    setOwnerSearch({ text: '', state: 'idle' })
  }

  /** Typing in Select owner */
  function handleOwnerSearch(value: string) {
    const text = value.trim()
    clearTimeout(ownerSearchTimer.current)
    const search = ++latestOwnerSearch.current
    setOwners([])
    if (text.length < OWNER_SEARCH_MIN_LENGTH) {
      setOwnerSearch({ text, state: 'idle' })
      return
    }
    setOwnerSearch({ text, state: 'loading' })
    ownerSearchTimer.current = setTimeout(async () => {
      const result = await callAction(() => searchVehicleOwners({ search: text }))
      if (search !== latestOwnerSearch.current) return
      if (result.success) {
        setOwners(result.data)
        setOwnerSearch({ text, state: 'done' })
      } else {
        setOwnerSearch({ text, state: 'idle' })
        handleResult(result)
      }
    }, OWNER_SEARCH_DELAY_MS)
  }

  /** A saved owner fills in their details. A new owner, or clearing the box, takes those out again. */
  function handleOwnerChange(value: string) {
    const previous = chosenOwner !== NEW_OWNER ? chosenOwner : null
    const owner = owners.find((found) => String(found.id) === value)
    ownerChosen.current = value !== ''
    setChosenOwner(owner ?? (value === NEW_OWNER ? NEW_OWNER : null))
    if (owner) {
      void formik.setValues((values) => ({ ...values, ...ownerFields(owner) }))
      // The daily work's owner, if it was filled in, has been replaced
      setLookup((current) => (current.state === 'new' ? { state: 'new', vehicleNo: current.vehicleNo } : current))
    } else if (previous) {
      void formik.setValues((values) => ({
        ...values,
        ownerFirstName: '',
        ownerMiddleName: '',
        ownerLastName: '',
        birthDate: null,
        address: '',
        mobileNo: '',
      }))
    }
  }

  const ownerOptions: SelectOption[] = [
    ...owners.map(toOwnerOption),
    // Kept in the list so its name still shows after another search
    ...(chosenOwner && chosenOwner !== NEW_OWNER && !owners.some((owner) => owner.id === chosenOwner.id)
      ? [toOwnerOption(chosenOwner)]
      : []),
    {
      value: NEW_OWNER,
      label: '+ Add new owner',
      description:
        ownerSearch.state === 'loading'
          ? 'Searching saved owners…'
          : ownerSearch.state === 'done' && owners.length === 0
            ? `No saved owner matches "${ownerSearch.text}". Fill in the details below.`
            : 'Not in the list? Fill in the details below.',
    },
  ]

  /** On leaving the series or vehicle no. of a new vehicle: says whether it's already saved */
  async function lookUpVehicle() {
    const series = formik.values.vehicleNoPrefix.trim().toUpperCase()
    const number = formik.values.vehicleNo.trim()
    const key = `${series}-${number}`
    if (key === lastLookup.current) return
    if (!vehicleSeries().isValidSync(series) || !vehicleNumber().isValidSync(number)) {
      clearLookup()
      return
    }

    lastLookup.current = key
    setLookup({ state: 'loading' })
    const result = await callAction(() => loadVehicle({ series, number }))
    // The number was changed while this one loaded; that lookup takes over
    if (lastLookup.current !== key) return

    if (!result.success) {
      handleResult(result)
      clearLookup()
    } else if (result.data) {
      setLookup({ state: 'saved', vehicleNo: result.data.vehicleNo })
    } else {
      setLookup({ state: 'new', vehicleNo: key })
      await fillOwner(key)
    }
  }

  /** A new vehicle that has had daily work: fills in its owner from there, unless one was typed */
  async function fillOwner(vehicleNo: string) {
    const result = await callAction(() => loadLastVehicleOwner({ vehicleNo }))
    // Only a help: if it fails, the owner is typed by hand. A changed vehicle no. has its own lookup.
    if (!result.success || !result.data || lastLookup.current !== vehicleNo || ownerChosen.current) return
    const owner = result.data
    const { ownerFirstName, ownerMiddleName, ownerLastName } = formik.values
    if (ownerFirstName || ownerMiddleName || ownerLastName) return
    void formik.setValues((values) =>
      values.ownerFirstName || values.ownerMiddleName || values.ownerLastName
        ? values
        : {
            ...values,
            ownerFirstName: owner.firstName,
            ownerMiddleName: owner.middleName,
            ownerLastName: owner.lastName,
            birthDate: values.birthDate ?? toDay(owner.birthDate),
            address: values.address || owner.address,
            mobileNo: values.mobileNo || owner.phoneNo,
            vehicleClass: values.vehicleClass || matchName(classes.names, owner.vehicleClass),
          },
    )
    setLookup({ state: 'new', vehicleNo, ownerFrom: owner.inwardId })
  }

  /** Choosing a tax type or its "from" date works out when the tax ends */
  function setTaxEnd(tax: string, from: Dayjs | null) {
    if (tax === ONE_TIME_TAX) formik.setFieldValue('taxTo', null)
    else if (TAX_MONTHS[tax] && from?.isValid()) formik.setFieldValue('taxTo', periodEnd(from, TAX_MONTHS[tax]))
  }

  /** RLW or UW changed: works out LC, which can still be typed over */
  function setWeight(name: 'rlw' | 'uw', value: string) {
    formik.setFieldValue(name, value)
    const capacity = loadCapacity(name === 'rlw' ? value : formik.values.rlw, name === 'uw' ? value : formik.values.uw)
    if (capacity !== null) formik.setFieldValue('lc', capacity)
  }

  // Shared props for the plain text inputs and the date pickers
  const field = (name: FieldName) => ({ size: 'sm' as const, ...fieldProps(formik, name) })
  const date = (name: DateField) => {
    const props = dateFieldProps(formik, name)
    return {
      size: 'sm' as const,
      format: 'DD/MM/YYYY',
      ...props,
      onChange: (value: Dayjs | null) => {
        props.onChange(value)
        const period = PERIODS.find(({ from }) => from === name)
        if (period && value?.isValid()) formik.setFieldValue(period.to, periodEnd(value, period.months))
        if (name === 'taxFrom') setTaxEnd(formik.values.tax, value)
      },
    }
  }
  /** A dropdown fed by a master list; a load failure shows in place of the field's own error */
  const masterSelect = (name: FieldName, list: MasterList) => {
    const props = fieldProps(formik, name)
    return {
      ...props,
      size: 'sm' as const,
      options: toOptions(list.names, String(props.value ?? '')),
      searchable: true,
      placeholder: 'Select',
      onValueChange: (value: string) => formik.setFieldValue(name, value),
      error: Boolean(list.error) || props.error,
      helperText: list.error ?? props.helperText,
    }
  }

  return (
    <>
      <Link
        href={VEHICLES_PATH}
        className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
      >
        <ArrowLeft className="size-4" />
        Back to vehicles
      </Link>
      <div className="eyebrow mt-3">Master</div>
      <h1 className="mt-1 font-heading text-2xl font-bold tracking-tight">{vehicle ? 'Edit Vehicle' : 'Add Vehicle'}</h1>

      {/* Two columns only when the Forms panel is shown (editing) */}
      <div className={`mt-6 grid items-start gap-5 ${vehicle ? 'xl:grid-cols-[minmax(0,1fr)_240px]' : ''}`}>
        <form onSubmit={formik.handleSubmit} noValidate className="flex flex-col gap-4 rounded-2xl bg-background p-5">
          <Section title="Vehicle details">
            <div className="grid grid-cols-[96px_minmax(0,1fr)] items-start gap-2 sm:col-span-2">
              <Input
                {...field('vehicleNoPrefix')}
                label="Series"
                placeholder="MH14"
                required
                // The number identifies the saved vehicle, so it can't be changed while editing
                disabled={Boolean(vehicle)}
                // Capital letters and digits only: "mh 14-ka" becomes "MH14KA"
                onChange={(event) =>
                  formik.setFieldValue('vehicleNoPrefix', event.target.value.replace(/[^a-z0-9]/gi, '').toUpperCase())
                }
                onBlur={(event) => {
                  formik.handleBlur(event)
                  void lookUpVehicle()
                }}
                slotProps={{ htmlInput: { maxLength: VEHICLE_SERIES_MAX_LENGTH } }}
              />
              <Input
                {...field('vehicleNo')}
                label="Vehicle no."
                placeholder="e.g. 4566"
                required
                disabled={Boolean(vehicle)}
                // Digits only: anything else typed or pasted is dropped
                onChange={(event) => formik.setFieldValue('vehicleNo', event.target.value.replace(/\D/g, ''))}
                onBlur={(event) => {
                  formik.handleBlur(event)
                  void lookUpVehicle()
                }}
                slotProps={{
                  htmlInput: { inputMode: 'numeric', maxLength: VEHICLE_NUMBER_MAX_LENGTH },
                  input: {
                    endAdornment: lookup.state === 'loading' && (
                      <Loader2 className="size-4 animate-spin text-muted-foreground" aria-label="Loading vehicle" />
                    ),
                  },
                }}
              />
              {lookup.state === 'new' && (
                <p role="status" className="col-span-2 text-xs text-muted-foreground">
                  {lookup.vehicleNo} is a new vehicle. Fill in its details and save.
                  {lookup.ownerFrom && ` The owner is filled in from daily work entry ${lookup.ownerFrom}.`}
                </p>
              )}
              {lookup.state === 'saved' && (
                <p role="status" className="col-span-2 text-xs text-red-600">
                  {lookup.vehicleNo} is already saved.{' '}
                  <Link
                    href={`${VEHICLES_PATH}/edit/${encodeURIComponent(lookup.vehicleNo)}`}
                    className="font-medium text-primary underline"
                  >
                    Edit it
                  </Link>
                </p>
              )}
            </div>
            <div className="sm:col-span-2">
              <Select {...masterSelect('vehicleClass', classes)} label="Class" />
            </div>

            <Select {...masterSelect('make', makes)} label="Make" />
            <Select {...masterSelect('model', models)} label="Model" />
            <Input {...field('engineNo')} label="Engine no." placeholder="Enter engine no." />
            <Input {...field('chassisNo')} label="Chassis no." placeholder="Enter chassis no." />

            <DatePicker {...date('registrationDate')} topLabel="Registration date" disableFuture />
            <DatePicker {...date('arrivedDate')} topLabel="Arrived date" disableFuture />
            <Input {...field('region')} label="Region" placeholder="Enter RTO region" />
            <Select {...masterSelect('bodyType', bodyTypes)} label="Body type" />

            <Input
              {...field('seatingCapacity')}
              type="number"
              label="Seating capacity"
              placeholder="Enter seats"
              slotProps={{ htmlInput: { min: 0, step: 1 } }}
            />
            <Input {...field('rrCbr')} label="RR/CBR" placeholder="Enter RR/CBR" />
            <Input {...field('rlw')} onChange={(event) => setWeight('rlw', event.target.value)} label="RLW" placeholder="Enter RLW" />
            <Input {...field('uw')} onChange={(event) => setWeight('uw', event.target.value)} label="UW" placeholder="Enter UW" />
            <Input {...field('lc')} label="LC" placeholder="RLW − UW" />
          </Section>

          <Section title="Owner">
            {/* Adding only: an owner who already has a vehicle needn't be typed again */}
            {!vehicle && (
              <div className="sm:col-span-2 lg:col-span-4">
                <Select
                  label="Select owner"
                  size="sm"
                  searchable
                  placeholder="Type owner name or mobile no."
                  options={ownerOptions}
                  value={chosenOwner === null ? '' : chosenOwner === NEW_OWNER ? NEW_OWNER : String(chosenOwner.id)}
                  onSearch={handleOwnerSearch}
                  onValueChange={handleOwnerChange}
                  loading={ownerSearch.state === 'loading'}
                  helperText={
                    chosenOwner && chosenOwner !== NEW_OWNER
                      ? 'Details filled in from their newest vehicle. Changes here apply to this vehicle only.'
                      : undefined
                  }
                />
              </div>
            )}
            <Input {...field('ownerFirstName')} label="First name" placeholder="Enter first name" required />
            <Input {...field('ownerMiddleName')} label="Middle name" placeholder="Enter middle name" required />
            <Input {...field('ownerLastName')} label="Last name" placeholder="Enter last name" required />
            <DatePicker {...date('birthDate')} topLabel="Birth date" disableFuture />
            <div className="sm:col-span-2">
              <Input {...field('address')} label="Address" placeholder="Enter address" multiline minRows={2} required />
            </div>
            <Input {...field('mobileNo')} type="tel" label="Mobile no." placeholder="Enter mobile no." />
          </Section>

          <Section title="Transfer">
            <Input {...field('transferOwner')} label="Transfer owner" placeholder="Enter new owner" />
            <Input {...field('transferSonOf')} label="Transfer son of" placeholder="Enter father's name" />
            <Input {...field('transferAddress')} label="Address" placeholder="Enter address" />
            <Input {...field('transferPhone')} type="tel" label="Phone/mobile no." placeholder="Enter phone no." />
          </Section>

          <Section title="Tax" action={<SmsButton label="Send tax SMS" />}>
            <Select
              {...fieldProps(formik, 'tax')}
              size="sm"
              label="Tax"
              displayEmpty
              options={taxTypes.options}
              onValueChange={(tax) => {
                formik.setFieldValue('tax', tax)
                setTaxEnd(tax, formik.values.taxFrom)
              }}
              error={Boolean(taxTypes.error)}
              helperText={taxTypes.error ?? undefined}
            />
            <DatePicker {...date('taxFrom')} topLabel="Tax from" />
            <DatePicker {...date('taxTo')} topLabel="Tax to" disabled={formik.values.tax === ONE_TIME_TAX} />
            <Input {...field('taxReceiptNo')} label="Tax receipt no." placeholder="Enter receipt no." />
            <DatePicker {...date('taxDate')} topLabel="Tax date" disableFuture />
          </Section>

          <Section title="Insurance" action={<SmsButton label="Send insurance SMS" />}>
            <Select {...masterSelect('insuranceCompany', insuranceCompanies)} label="Insurance company" />
            <Input {...field('policyNo')} label="Policy no." placeholder="Enter policy no." />
            <DatePicker {...date('insuranceFrom')} topLabel="From" />
            <DatePicker {...date('insuranceTo')} topLabel="To" />
          </Section>

          <Section title="Permits" action={
            <div className="flex flex-wrap gap-3">
              <SmsButton label="Send regional permit SMS" />
              <SmsButton label="Send national permit SMS" />
            </div>
          }>
            <Input {...field('regionalPermitNo')} label="Regional permit no." placeholder="Enter permit no." />
            <DatePicker {...date('regionalPermitFrom')} topLabel="From" />
            <DatePicker {...date('regionalPermitTo')} topLabel="To" />
            <div className="hidden lg:block" />
            <Input {...field('nationalPermitNo')} label="National permit no." placeholder="Enter permit no." />
            <DatePicker {...date('nationalPermitFrom')} topLabel="From" />
            <DatePicker {...date('nationalPermitTo')} topLabel="To" />
          </Section>

          <Section title="Fitness & PUC" action={<SmsButton label="Send fitness SMS" />}>
            <DatePicker {...date('fitnessFrom')} topLabel="Fitness from" />
            <DatePicker {...date('fitnessTo')} topLabel="Fitness to" />
            <DatePicker {...date('pucFrom')} topLabel="PUC from" />
            <DatePicker {...date('pucTo')} topLabel="PUC to" />
          </Section>

          <Section title="Professional tax" action={<SmsButton label="Send professional tax SMS" />}>
            <DatePicker {...date('professionalTaxFrom')} topLabel="From" />
            <DatePicker {...date('professionalTaxTo')} topLabel="To" />
            <Input {...field('professionalTaxReceiptNo')} label="Receipt no." placeholder="Enter receipt no." />
            <DatePicker {...date('professionalTaxReceiptDate')} topLabel="Receipt date" disabled helperText={NOT_STORED} />
          </Section>

          <Section title="Environmental tax" action={<SmsButton label="Send environmental tax SMS" />}>
            <DatePicker {...date('environmentalTaxFrom')} topLabel="From" />
            <DatePicker {...date('environmentalTaxTo')} topLabel="To" />
            <Input {...field('environmentalTaxReceiptNo')} label="Receipt no." placeholder="Enter receipt no." />
            <DatePicker {...date('environmentalTaxReceiptDate')} topLabel="Receipt date" disabled helperText={NOT_STORED} />
          </Section>

          <Section title="Speed governor">
            <Input {...field('speedGovernorNo')} label="Speed governor no." placeholder="Enter governor no." />
            <Input {...field('speedGovernorCompany')} label="Company" placeholder="Enter company" />
            <Input {...field('sealNo')} label="Seal no." placeholder="Enter seal no." />
            <DatePicker {...date('speedGovernorDate')} topLabel="Date" />
          </Section>

          <Section title="NOC">
            <Input {...field('nocFromState')} label="NOC from state" placeholder="Enter state" />
            <Input {...field('nocFrom')} label="NOC from" placeholder="Enter RTO" />
            <Input {...field('nocIssuedTo')} label="NOC issued to" placeholder="Enter RTO" />
            <Input {...field('nocToState')} label="NOC to state" placeholder="Enter state" />
          </Section>

          <div className="mt-1 flex flex-wrap items-center gap-3">
            <Button type="submit" size="lg" disabled={formik.isSubmitting || unchanged}>
              <Save />
              {vehicle ? (formik.isSubmitting ? 'Updating…' : 'Update') : formik.isSubmitting ? 'Saving…' : 'Save'}
            </Button>
            <Button type="button" size="lg" variant="outline" onClick={() => router.push(VEHICLES_PATH)}>
              <X />
              Cancel
            </Button>
          </div>
        </form>

        {/* Forms print a saved vehicle, so they are shown only when editing */}
        {vehicle && (
          <aside className="rounded-2xl bg-background p-5">
            <h2 className="font-heading text-base font-semibold">Forms</h2>
            <ul className="mt-3 grid gap-1 sm:grid-cols-3 xl:grid-cols-1">
              {VEHICLE_FORM_LINKS.map((form) => {
                const available = availableFormIds.includes(form.id)
                return (
                  <li key={form.id}>
                    <Button
                      type="button"
                      variant="link"
                      className="h-auto justify-start px-0 py-1 underline disabled:no-underline"
                      disabled={!available}
                      title={available ? undefined : 'Not available yet'}
                      // Each form opens in its own window, where it can be printed or downloaded
                      onClick={() => window.open(vehicleFormPath(form.id, vehicle.vehicleNo), '_blank')}
                    >
                      {form.name}
                    </Button>
                  </li>
                )
              })}
            </ul>
          </aside>
        )}
      </div>
    </>
  )
}

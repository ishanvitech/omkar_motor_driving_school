'use client'

import { useRef, useState } from 'react'
import dayjs, { type Dayjs } from 'dayjs'
import { useFormik } from 'formik'
import { useRouter } from 'next/navigation'
import { Plus, Printer, Save, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import InputCheckbox from '@/components/ui/checkbox'
import { DatePicker } from '@/components/ui/date-picker'
import { Input } from '@/components/ui/input'
import { Select, type SelectOption } from '@/components/ui/select'
import { callAction } from '@/lib/actions/action-result'
import { useActionFeedback } from '@/lib/actions/use-action-feedback'
import { dateFieldProps, fieldProps } from '@/lib/form-fields'
import { vehicleReceiptPrintPath } from '@/features/vehicle-receipt/vehicle-receipt.constants'
import { loadLastVehicleOwner, saveVehicleWork, updateVehicleWork } from '@/features/vehicle-work/vehicle-work.actions'
import {
  DOCUMENTS,
  TYPES_OF_WORK,
  VEHICLE_NO_MAX_LENGTH,
  VEHICLE_WORK_MAX_LENGTH as MAX,
  vehicleWorkFormSchema,
} from '@/features/vehicle-work/vehicle-work.schema'
import type { InwardType } from '@/features/inward-type/inward-type.types'
import type { VehicleClass } from '@/features/vehicle-class/vehicle-class.types'
import type { LastVehicleOwner, VehicleWorkEntry } from '@/features/vehicle-work/vehicle-work.types'

// cashinward.class stores the class name, so the option value is the name too
const toClassOption = (row: VehicleClass): SelectOption => ({ label: row.name, value: row.name })
// The cash type is stored by id; the Select wants string values
const toCashTypeOption = (row: InwardType): SelectOption => ({ label: row.name, value: String(row.id) })

// A function, so the date of work defaults to today each time the form is reset
const emptyForm = (vehicleClass: string, cashType: string) => ({
  vehicleNo: '',
  vehicleClass,
  firstName: '',
  middleName: '',
  lastName: '',
  birthDate: null as Dayjs | null,
  phoneNo: '',
  phoneNo2: '',
  address: '',
  cashType,
  dateOfWork: dayjs() as Dayjs | null,
  typesOfWork: [] as string[],
  otherWork: '',
  documents: [] as string[],
  otherDocument: '',
  // Formik stores number inputs as numbers once filled in
  totalAmount: '' as number | '',
  paidAmount: '' as number | '',
})

type FormValues = ReturnType<typeof emptyForm>
type FieldName = Exclude<keyof FormValues, 'typesOfWork' | 'documents' | 'birthDate' | 'dateOfWork'>

/** A saved entry as form values */
const toFormValues = ({ inwardId: _inwardId, ...entry }: VehicleWorkEntry): FormValues => ({
  ...entry,
  birthDate: entry.birthDate ? dayjs(entry.birthDate) : null,
  dateOfWork: entry.dateOfWork ? dayjs(entry.dateOfWork) : null,
})

/** Dates go to the server as 'YYYY-MM-DD' */
const toWire = ({ birthDate, dateOfWork, ...values }: FormValues) => ({
  ...values,
  birthDate: birthDate?.format('YYYY-MM-DD') ?? null,
  dateOfWork: dateOfWork?.format('YYYY-MM-DD') ?? null,
})

const formatDay = (value: string | null) => (value ? dayjs(value).format('DD/MM/YYYY') : '—')

/** The fields filled from the vehicle's last entry, in the form's shape */
const ownerValues = (owner: LastVehicleOwner, defaultClass: string) => ({
  vehicleClass: owner.vehicleClass || defaultClass,
  firstName: owner.firstName,
  middleName: owner.middleName,
  lastName: owner.lastName,
  birthDate: owner.birthDate ? dayjs(owner.birthDate) : null,
  phoneNo: owner.phoneNo,
  phoneNo2: owner.phoneNo2,
  address: owner.address,
})

const ownerNameOf = (values: Pick<FormValues, 'firstName' | 'middleName' | 'lastName'>) =>
  [values.firstName, values.middleName, values.lastName].join('|')

const LIST_PATH = '/admin/vehicleDailyWork'

const amountInput = { htmlInput: { min: 0, step: 'any' } }
const maxLength = (length: number) => ({ slotProps: { htmlInput: { maxLength: length } } })

interface VehicleDailyWorkFormProps {
  /** The entry to edit; left out when adding a new one */
  entry?: VehicleWorkEntry
  classes: VehicleClass[]
  /** Set when the classes could not be loaded */
  classesError: string | null
  inwardTypes: InwardType[]
  /** Set when the cash types could not be loaded */
  inwardTypesError: string | null
}

/** The Add and Edit pages of Vehicle Daily Work */
export function VehicleDailyWorkForm({
  entry,
  classes,
  classesError,
  inwardTypes,
  inwardTypesError,
}: VehicleDailyWorkFormProps) {
  const router = useRouter()
  const { handleResult } = useActionFeedback()
  const cashTypeOptions = inwardTypes.map(toCashTypeOption)
  const defaultClass = classes[0]?.name ?? ''
  // "Cash" — first by id
  const defaultCashType = cashTypeOptions[0]?.value ?? ''
  // Once added, the buttons stay off until the entry's page opens, so it can't be saved twice
  const [added, setAdded] = useState(false)

  // The vehicle no. last looked up, and the owner filled in for it
  const lookedUpVehicleNo = useRef('')
  const [filledOwner, setFilledOwner] = useState<LastVehicleOwner | null>(null)

  const formik = useFormik({
    initialValues: entry ? toFormValues(entry) : emptyForm(defaultClass, defaultCashType),
    validationSchema: vehicleWorkFormSchema,
    onSubmit: async (values, helpers) => {
      const result = await callAction(() =>
        entry ? updateVehicleWork({ ...toWire(values), inwardId: entry.inwardId }) : saveVehicleWork(toWire(values)),
      )
      handleResult(result, helpers)
      if (!result.success) return
      // Forgets the looked-up vehicle, so a lookup still running can't change the form
      lookedUpVehicleNo.current = ''
      setFilledOwner(null)
      if (entry) {
        helpers.resetForm({ values: toFormValues(result.data) })
      } else {
        // A new entry opens on its own page, where its receipt can be printed
        setAdded(true)
        router.replace(`${LIST_PATH}/edit/${result.data.inwardId}`)
      }
    },
  })

  /**
   * On leaving the vehicle no. of a new entry: fills the owner's details from the vehicle's last entry.
   * An owner typed by hand is never overwritten.
   */
  async function lookUpVehicle() {
    const vehicleNo = formik.values.vehicleNo.trim()
    if (entry || vehicleNo === lookedUpVehicleNo.current) return
    lookedUpVehicleNo.current = vehicleNo
    const previous = filledOwner && ownerValues(filledOwner, defaultClass)
    const result = vehicleNo ? await callAction(() => loadLastVehicleOwner({ vehicleNo })) : null
    // The vehicle no. was changed, or the entry saved, while this one loaded
    if (lookedUpVehicleNo.current !== vehicleNo) return
    if (result && !result.success) {
      lookedUpVehicleNo.current = ''
      handleResult(result)
      return
    }

    const owner = result?.data ?? null
    const typedOwner = ownerNameOf(formik.values)
    const untouched = typedOwner === '||' || (previous !== null && typedOwner === ownerNameOf(previous))
    if (untouched && (owner || previous)) {
      const blank = emptyForm(defaultClass, defaultCashType)
      const next = owner
        ? ownerValues(owner, defaultClass)
        : {
            vehicleClass: defaultClass,
            firstName: '',
            middleName: '',
            lastName: '',
            birthDate: blank.birthDate,
            phoneNo: '',
            phoneNo2: '',
            address: '',
          }
      void formik.setValues((values) =>
        // Typed while the lookup ran: leave it
        ownerNameOf(values) === typedOwner ? { ...values, ...next } : values,
      )
      setFilledOwner(owner)
    }
  }

  /** Adds or removes one checkbox value from a list field */
  function toggle(name: 'typesOfWork' | 'documents', value: string, checked: boolean) {
    const current = formik.values[name]
    formik.setFieldValue(name, checked ? [...current, value] : current.filter((item) => item !== value))
  }

  // An old entry may use a class that is no longer in the list; keep it selectable
  const classOptions = classes.map(toClassOption)
  const currentClass = formik.values.vehicleClass
  if (currentClass && !classOptions.some((option) => option.value === currentClass)) {
    classOptions.push({ label: currentClass, value: currentClass })
  }

  const { totalAmount, paidAmount } = formik.values
  // Worked out from the two amounts, so it can't disagree with them
  const balanceAmount = totalAmount === '' && paidAmount === '' ? '' : Number(totalAmount || 0) - Number(paidAmount || 0)

  // Shared props for the plain text inputs
  const field = (name: FieldName) => ({ size: 'sm' as const, ...fieldProps(formik, name) })
  const classField = fieldProps(formik, 'vehicleClass')
  const cashTypeField = fieldProps(formik, 'cashType')
  const busy = formik.isSubmitting || added

  return (
    <>
      <div className="eyebrow">Daily Work</div>
      <h1 className="mt-1 font-heading text-2xl font-bold tracking-tight">
        {entry ? 'Edit Vehicle Daily Work' : 'Add Vehicle Daily Work'}
      </h1>

      <form onSubmit={formik.handleSubmit} noValidate className="mt-6 rounded-2xl bg-background p-5">
        <h2 className="font-heading text-base font-semibold">Vehicle Inward</h2>

        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {/* Given by the server when the entry is saved */}
          <Input
            size="sm"
            name="inwardId"
            label="Inward ID"
            value={entry ? String(entry.inwardId) : 'Given on saving'}
            disabled
          />
          <div>
            <Input
              {...field('vehicleNo')}
              {...maxLength(VEHICLE_NO_MAX_LENGTH)}
              label="Vehicle no."
              placeholder="Enter vehicle no."
              required
              onBlur={(event) => {
                formik.handleBlur(event)
                void lookUpVehicle()
              }}
            />
            {filledOwner && (
              <p role="status" className="mt-1 text-xs text-muted-foreground">
                Owner details filled from inward ID {filledOwner.inwardId} ({formatDay(filledOwner.dateOfWork)}).
              </p>
            )}
          </div>
          <Select
            {...classField}
            error={Boolean(classesError) || classField.error}
            helperText={classesError ?? classField.helperText}
            size="sm"
            label="Class"
            displayEmpty
            options={classOptions}
          />

          <Input {...field('firstName')} {...maxLength(MAX.name)} label="First name" placeholder="Enter first name" required />
          <Input {...field('middleName')} {...maxLength(MAX.name)} label="Middle name" placeholder="Enter middle name" required />
          <Input {...field('lastName')} {...maxLength(MAX.name)} label="Last name" placeholder="Enter last name" required />

          <DatePicker
            {...dateFieldProps(formik, 'birthDate')}
            size="sm"
            topLabel="Birth date"
            format="DD/MM/YYYY"
            disableFuture
          />
          <Input {...field('phoneNo')} type="tel" label="Phone no." placeholder="Enter phone no." required />
          <Input {...field('phoneNo2')} type="tel" label="Phone no. 2" placeholder="Enter phone no. 2" />

          <Input
            {...field('address')}
            {...maxLength(MAX.address)}
            label="Address"
            placeholder="Enter address"
            multiline
            minRows={2}
            required
          />
          <Select
            {...cashTypeField}
            error={Boolean(inwardTypesError) || cashTypeField.error}
            helperText={inwardTypesError ?? cashTypeField.helperText}
            size="sm"
            label="Cash type"
            displayEmpty
            options={cashTypeOptions}
          />
          <DatePicker
            {...dateFieldProps(formik, 'dateOfWork')}
            size="sm"
            topLabel="Date of work"
            format="DD/MM/YYYY"
            disableFuture
          />
        </div>

        <fieldset className="mt-5 rounded-xl border border-border p-4">
          <legend className="px-1 text-sm font-medium text-foreground">
            Type of work
          </legend>
          <div className="flex flex-wrap gap-x-2">
            {TYPES_OF_WORK.map((work) => (
              <InputCheckbox
                key={work}
                label={work}
                size="small"
                checked={formik.values.typesOfWork.includes(work)}
                onChange={(checked) => toggle('typesOfWork', work, checked)}
              />
            ))}
          </div>
          <div className="mt-2 max-w-sm">
            <Input {...field('otherWork')} {...maxLength(MAX.other)} label="Other" placeholder="Enter other work" />
          </div>
        </fieldset>

        <fieldset className="mt-4 rounded-xl border border-border p-4">
          <legend className="px-1 text-sm font-medium text-foreground">
            Document submitted
          </legend>
          <div className="flex flex-wrap gap-x-2">
            {DOCUMENTS.map((document) => (
              <InputCheckbox
                key={document}
                label={document}
                size="small"
                checked={formik.values.documents.includes(document)}
                onChange={(checked) => toggle('documents', document, checked)}
              />
            ))}
          </div>
          <div className="mt-2 max-w-sm">
            <Input {...field('otherDocument')} {...maxLength(MAX.other)} label="Other" placeholder="Enter other document" />
          </div>
        </fieldset>

        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Input
            {...field('totalAmount')}
            type="number"
            label="Total amount"
            placeholder="Enter total amount"
            required
            slotProps={amountInput}
          />
          <Input
            {...field('paidAmount')}
            type="number"
            label="Paid amount"
            placeholder="Enter paid amount"
            required
            slotProps={amountInput}
          />
          <Input
            size="sm"
            name="balanceAmount"
            label="Balance amount"
            placeholder="Total − paid"
            value={balanceAmount}
            slotProps={{ htmlInput: { readOnly: true } }}
          />
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <Button type="submit" size="lg" disabled={busy}>
            <Save />
            {entry ? (busy ? 'Updating…' : 'Update') : busy ? 'Saving…' : 'Save'}
          </Button>
          {/* Back to the list, without saving */}
          <Button type="button" size="lg" variant="destructive" disabled={busy} onClick={() => router.push(LIST_PATH)}>
            <X />
            Cancel
          </Button>
          {entry && (
            <>
              <Button type="button" size="lg" variant="outline" disabled={busy} onClick={() => router.push(`${LIST_PATH}/add`)}>
                <Plus />
                Add new
              </Button>
              {/* The entry's fee receipt, in a new window */}
              <Button
                type="button"
                size="lg"
                variant="link"
                onClick={() => window.open(vehicleReceiptPrintPath(entry.inwardId), '_blank')}
              >
                <Printer />
                Print receipt
              </Button>
            </>
          )}
        </div>
      </form>
    </>
  )
}

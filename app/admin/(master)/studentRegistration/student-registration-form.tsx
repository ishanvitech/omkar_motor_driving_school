'use client'

import { useState } from 'react'
import dayjs, { type Dayjs } from 'dayjs'
import { useFormik } from 'formik'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowLeft, Loader2, Pencil, Printer, Save, X } from 'lucide-react'
import * as yup from 'yup'
import { Button } from '@/components/ui/button'
import InputCheckbox from '@/components/ui/checkbox'
import { DatePicker } from '@/components/ui/date-picker'
import { FieldLabel } from '@/components/ui/field-label'
import { Input } from '@/components/ui/input'
import { RadioGroup } from '@/components/ui/radio-group'
import { Select, type SelectOption } from '@/components/ui/select'
import { callAction } from '@/lib/actions/action-result'
import { useActionFeedback } from '@/lib/actions/use-action-feedback'
import { dateFieldProps, fieldProps } from '@/lib/form-fields'
import {
  notBefore,
  optionalEmail,
  optionalPastDate,
  optionalText,
  requiredAmount,
  requiredPastDate,
  requiredPhone,
  requiredText,
} from '@/lib/validation'
import { lookUpStudent, saveStudent, updateStudent } from '@/features/student/student.actions'
import { studentReceiptPrintPath } from '@/features/student-receipt/student-receipt.constants'
import type { StudentRecord } from '@/features/student/student.types'
import { STUDENT_FORM_LINKS, studentFormPath } from '@/features/student-forms/student-forms.constants'

const BLOOD_GROUPS: SelectOption[] = ['A', 'A+', 'A-', 'B', 'B+', 'B-', 'O', 'O+', 'O-', 'AB', 'AB+', 'AB-'].map((group) => ({
  label: group,
  value: group,
}))

const YES_NO: SelectOption[] = [
  { label: 'No', value: 'No' },
  { label: 'Yes', value: 'Yes' },
]

const LICENCE_TYPES: SelectOption[] = [
  { label: 'Transport', value: 'Transport' },
  { label: 'Non Transport', value: 'Non Transport' },
]

/** The students list, where "Back" and Cancel (when editing) go */
const STUDENTS_PATH = '/admin/studentRegistration'

// A function, so the date of enrollment defaults to today each time the form is reset
const emptyForm = () => ({
  inwardId: '',
  enrollmentDate: dayjs() as Dayjs | null,
  rdlDdl: false,
  firstName: '',
  middleName: '',
  lastName: '',
  relation: '',
  mobileNo: '',
  birthDate: null as Dayjs | null,
  permanentAddress: '',
  temporaryAddress: '',
  email: '',
  bloodGroup: 'A',
  identificationMark: '',
  qualification: '',
  hasPreviousLicence: 'No',
  previousLicenceClass: '',
  previousLicenceNo: '',
  previousLicenceIssuedOn: null as Dayjs | null,
  previousLicenceExpiresOn: null as Dayjs | null,
  learningLicenceNo: '',
  learningLicenceIssuedOn: null as Dayjs | null,
  learningLicenceExpiresOn: null as Dayjs | null,
  // Formik stores number inputs as numbers once filled in
  totalAmount: '' as number | '',
  paidAmount: '' as number | '',
  classes: [] as string[],
  otherClass: '',
  licenceType: '',
  acceptedBy: '',
})

type FormValues = ReturnType<typeof emptyForm>

const toDay = (value: string | null) => (value ? dayjs(value) : null)

/** A saved student in the form's shape */
function toFormValues(student: StudentRecord): FormValues {
  return {
    ...emptyForm(),
    ...student,
    inwardId: String(student.inwardId),
    enrollmentDate: toDay(student.enrollmentDate),
    birthDate: toDay(student.birthDate),
    previousLicenceIssuedOn: toDay(student.previousLicenceIssuedOn),
    previousLicenceExpiresOn: toDay(student.previousLicenceExpiresOn),
    learningLicenceIssuedOn: toDay(student.learningLicenceIssuedOn),
    learningLicenceExpiresOn: toDay(student.learningLicenceExpiresOn),
    hasPreviousLicence: student.hasPreviousLicence ? 'Yes' : 'No',
    bloodGroup: student.bloodGroup,
  }
}
type DateField =
  | 'enrollmentDate'
  | 'birthDate'
  | 'previousLicenceIssuedOn'
  | 'previousLicenceExpiresOn'
  | 'learningLicenceIssuedOn'
  | 'learningLicenceExpiresOn'
type FieldName = Exclude<keyof FormValues, DateField | 'rdlDdl' | 'classes'>

/** Required only when the student already holds a licence */
const whenPreviousLicence = <S extends yup.Schema>(schema: S, required: S) =>
  schema.when('hasPreviousLicence', { is: 'Yes', then: () => required })

const validationSchema = yup.object({
  enrollmentDate: requiredPastDate('Date of enrollment'),
  firstName: requiredText('First name'),
  middleName: requiredText('Middle name'),
  lastName: requiredText('Last name'),
  relation: optionalText(),
  mobileNo: requiredPhone('Mobile no.'),
  birthDate: requiredPastDate('Date of birth'),
  permanentAddress: requiredText('Permanent address'),
  temporaryAddress: optionalText(),
  email: optionalEmail(),
  bloodGroup: optionalText(),
  identificationMark: optionalText(),
  qualification: optionalText(),
  hasPreviousLicence: requiredText('Has previous licence'),
  previousLicenceClass: whenPreviousLicence(optionalText(), requiredText('Previous licence class')),
  previousLicenceNo: whenPreviousLicence(optionalText(), requiredText('Previous licence no.')),
  previousLicenceIssuedOn: optionalPastDate(),
  previousLicenceExpiresOn: notBefore(
    yup.mixed<Dayjs>().nullable(),
    'previousLicenceIssuedOn',
    'Expiry date cannot be before the issue date.',
  ),
  learningLicenceNo: optionalText(),
  learningLicenceIssuedOn: optionalPastDate(),
  learningLicenceExpiresOn: notBefore(
    yup.mixed<Dayjs>().nullable(),
    'learningLicenceIssuedOn',
    'Expiry date cannot be before the issue date.',
  ),
  totalAmount: requiredAmount('Total amount'),
  paidAmount: requiredAmount('Paid amount').test(
    'not-more-than-total',
    'Paid amount cannot be more than the total amount.',
    function (paid) {
      const total = this.parent.totalAmount
      return typeof paid !== 'number' || typeof total !== 'number' || paid <= total
    },
  ),
  classes: yup.array(yup.string()).test('one-class', 'Select at least one class of vehicle.', function (classes) {
    return Boolean(classes?.length) || Boolean(this.parent.otherClass?.trim())
  }),
  otherClass: optionalText(),
  licenceType: optionalText(),
  acceptedBy: optionalText(),
})

const amountInput = { htmlInput: { min: 0, step: 'any' } }

interface StudentRegistrationFormProps {
  /** Student types of work: the licence classes */
  classes: string[]
  /** Set when the classes could not be loaded */
  classesError: string | null
  /** The saved student being edited; left out on the add page */
  student?: StudentRecord
  /** Ids of the printable forms that are built (edit page only) */
  availableFormIds?: string[]
}

type Lookup = { state: 'idle' } | { state: 'loading' } | { state: 'missing'; inwardId: string }

const isoDate = (value: Dayjs | null) => value?.format('YYYY-MM-DD') ?? null

/** The form's values as the save actions take them: dates as 'YYYY-MM-DD' */
function toSaveInput(values: FormValues) {
  return {
    ...values,
    enrollmentDate: isoDate(values.enrollmentDate),
    birthDate: isoDate(values.birthDate),
    previousLicenceIssuedOn: isoDate(values.previousLicenceIssuedOn),
    previousLicenceExpiresOn: isoDate(values.previousLicenceExpiresOn),
    learningLicenceIssuedOn: isoDate(values.learningLicenceIssuedOn),
    learningLicenceExpiresOn: isoDate(values.learningLicenceExpiresOn),
  }
}

export function StudentRegistrationForm({ classes, classesError, student, availableFormIds = [] }: StudentRegistrationFormProps) {
  const router = useRouter()
  const { handleResult } = useActionFeedback()
  // A saved class that is no longer a type of work still shows, so it isn't lost from the list
  const classOptions = [...new Set([...classes, ...(student?.classes ?? [])])].map((name) => ({ label: name, value: name }))
  const [lookup, setLookup] = useState<Lookup>({ state: 'idle' })

  const formik = useFormik({
    initialValues: student ? toFormValues(student) : emptyForm(),
    validationSchema,
    onSubmit: async (values, helpers) => {
      const input = toSaveInput(values)
      if (student) {
        const result = await callAction(() => updateStudent({ ...input, inwardId: student.inwardId }))
        if (handleResult(result, helpers)) {
          // The saved values are now the form's starting point; the page re-reads the student
          helpers.resetForm({ values })
          router.refresh()
        }
        return
      }
      const result = await callAction(() => saveStudent(input))
      handleResult(result, helpers)
      // Opened for editing, where its forms and receipt can be printed
      if (result.success) router.push(`${STUDENTS_PATH}/edit/${result.data.inwardId}`)
    },
  })

  /** Add page: typing a saved student's inward ID opens that student for editing */
  async function openStudentByInwardId() {
    const inwardId = formik.values.inwardId.trim()
    if (student || !inwardId || lookup.state === 'loading') return
    setLookup({ state: 'loading' })
    const result = await callAction(() => lookUpStudent({ inwardId }))
    if (!result.success) {
      setLookup({ state: 'idle' })
      handleResult(result)
    } else if (result.data) {
      router.push(`${STUDENTS_PATH}/edit/${result.data.inwardId}`)
    } else {
      setLookup({ state: 'missing', inwardId })
    }
  }

  function setHasPreviousLicence(value: string) {
    // The previous licence details only apply to a student who has one
    formik.setValues({
      ...formik.values,
      hasPreviousLicence: value,
      ...(value === 'No' && {
        previousLicenceClass: '',
        previousLicenceNo: '',
        previousLicenceIssuedOn: null,
        previousLicenceExpiresOn: null,
      }),
    })
  }

  const { totalAmount, paidAmount } = formik.values
  // Worked out from the two amounts, so it can't disagree with them
  const balanceAmount = totalAmount === '' && paidAmount === '' ? '' : Number(totalAmount || 0) - Number(paidAmount || 0)

  // Shared props for the plain text inputs and the date pickers
  const field = (name: FieldName) => ({ size: 'sm' as const, ...fieldProps(formik, name) })
  const date = (name: DateField) => ({ size: 'sm' as const, format: 'DD/MM/YYYY', ...dateFieldProps(formik, name) })
  const hasPreviousLicence = formik.values.hasPreviousLicence === 'Yes'
  const classListError =
    classesError ?? (formik.touched.classes && typeof formik.errors.classes === 'string' ? formik.errors.classes : null)

  return (
    <>
      <Link
        href={STUDENTS_PATH}
        className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
      >
        <ArrowLeft className="size-4" />
        Back to students
      </Link>
      <div className="eyebrow mt-3">Master</div>
      <h1 className="mt-1 font-heading text-2xl font-bold tracking-tight">
        {student ? 'Edit Student' : 'Student Registration'}
      </h1>

      {/* Two columns only when the Forms panel is shown (editing) */}
      <div className={`mt-6 grid items-start gap-5 ${student ? 'xl:grid-cols-[minmax(0,1fr)_280px]' : ''}`}>
        <form onSubmit={formik.handleSubmit} noValidate className="rounded-2xl bg-background p-5">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              {/* Given by the server when a student is saved. On the add page, typing a saved
                  student's inward ID opens that student. It identifies the student, so it can't be changed. */}
              <Input
                {...field('inwardId')}
                label="Inward ID"
                placeholder="Type to open a student"
                disabled={Boolean(student)}
                onChange={(event) => {
                  setLookup({ state: 'idle' })
                  // Digits only: anything else typed or pasted is dropped
                  formik.setFieldValue('inwardId', event.target.value.replace(/\D/g, ''))
                }}
                onBlur={(event) => {
                  formik.handleBlur(event)
                  void openStudentByInwardId()
                }}
                onKeyDown={(event) => {
                  if (event.key !== 'Enter') return
                  // Enter opens the student instead of submitting the form
                  event.preventDefault()
                  void openStudentByInwardId()
                }}
                slotProps={{
                  htmlInput: { inputMode: 'numeric', maxLength: 15 },
                  input: {
                    endAdornment: lookup.state === 'loading' && (
                      <Loader2 className="size-4 animate-spin text-muted-foreground" aria-label="Loading student" />
                    ),
                  },
                }}
              />
              {lookup.state === 'missing' && (
                <p role="status" className="mt-1 text-xs text-red-600">
                  No student is registered with inward ID {lookup.inwardId}.
                </p>
              )}
            </div>
            <DatePicker {...date('enrollmentDate')} topLabel="Date of enrollment" required disableFuture />
            {/* Pushed down by the label's height so it lines up with the inputs */}
            <div className="flex items-center sm:pt-6">
              <InputCheckbox
                label="RDL/DDL"
                size="small"
                checked={formik.values.rdlDdl}
                onChange={(checked) => formik.setFieldValue('rdlDdl', checked)}
              />
            </div>

            <Input {...field('firstName')} label="Trainee first name" placeholder="Enter first name" required />
            <Input {...field('middleName')} label="Trainee middle name" placeholder="Enter middle name" required />
            <Input {...field('lastName')} label="Trainee last name" placeholder="Enter last name" required />

            <Input {...field('relation')} label="Relation" placeholder="e.g. Self, Father" />
            <Input {...field('mobileNo')} type="tel" label="Mobile no." placeholder="Enter mobile no." required />
            <DatePicker {...date('birthDate')} topLabel="Date of birth" required disableFuture />

            <Input
              {...field('permanentAddress')}
              label="Permanent address"
              placeholder="Enter permanent address"
              multiline
              minRows={2}
              required
            />
            <Input
              {...field('temporaryAddress')}
              label="Temporary address"
              placeholder="Enter temporary address"
              multiline
              minRows={2}
            />
            <Input {...field('email')} type="email" label="Email ID" placeholder="Enter email" />

            <Select {...fieldProps(formik, 'bloodGroup')} size="sm" label="Blood group" displayEmpty options={BLOOD_GROUPS} />
            <Input {...field('identificationMark')} label="Identification mark" placeholder="Enter identification mark" />
            <Input {...field('qualification')} label="Educational qualification" placeholder="Enter qualification" />
          </div>

          <fieldset className="mt-5 rounded-xl border border-border p-4">
            <legend className="px-1 text-sm font-medium text-foreground">Licence details</legend>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <Select
                {...fieldProps(formik, 'hasPreviousLicence')}
                size="sm"
                label="Has previous licence"
                options={YES_NO}
                onValueChange={setHasPreviousLicence}
              />
              <div className="lg:col-span-2">
                <Select
                  {...fieldProps(formik, 'previousLicenceClass')}
                  size="sm"
                  label="Previous licence class"
                  required={hasPreviousLicence}
                  disabled={!hasPreviousLicence}
                  displayEmpty
                  options={classOptions}
                />
              </div>

              <Input
                {...field('previousLicenceNo')}
                label="Previous licence no."
                placeholder="Enter previous licence no."
                required={hasPreviousLicence}
                disabled={!hasPreviousLicence}
              />
              <DatePicker {...date('previousLicenceIssuedOn')} topLabel="Issued on" disabled={!hasPreviousLicence} disableFuture />
              <DatePicker {...date('previousLicenceExpiresOn')} topLabel="Expiry date" disabled={!hasPreviousLicence} />

              <Input {...field('learningLicenceNo')} label="Learning licence no." placeholder="Enter learning licence no." />
              <DatePicker {...date('learningLicenceIssuedOn')} topLabel="Issued on" disableFuture />
              <DatePicker {...date('learningLicenceExpiresOn')} topLabel="Expiry date" />
            </div>
          </fieldset>

          <fieldset className="mt-4 rounded-xl border border-border p-4">
            <legend className="px-1 text-sm font-medium text-foreground">Class of vehicle</legend>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <Select
                name="classes"
                value={formik.values.classes}
                onBlur={() => formik.setFieldTouched('classes', true)}
                onValuesChange={(values) => formik.setFieldValue('classes', values)}
                error={Boolean(classListError)}
                helperText={classListError ?? undefined}
                multiple
                size="sm"
                label="Class of vehicle"
                placeholder="Select classes"
                required
                options={classOptions}
              />
              <Input {...field('otherClass')} label="Other class" placeholder="Enter other class" />
              <div>
                <FieldLabel>Licence type</FieldLabel>
                <RadioGroup
                  name="licenceType"
                  value={formik.values.licenceType}
                  options={LICENCE_TYPES}
                  onValueChange={(value) => formik.setFieldValue('licenceType', value)}
                />
              </div>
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
              required={!student}
              // When editing it's what has been paid so far; more is collected on Receipt From Student
              slotProps={student ? { htmlInput: { readOnly: true } } : amountInput}
              helperText={field('paidAmount').helperText ?? (student ? 'Collect more on Receipt From Student.' : undefined)}
            />
            <Input
              size="sm"
              name="balanceAmount"
              label="Balance amount"
              placeholder="Total − paid"
              value={balanceAmount}
              slotProps={{ htmlInput: { readOnly: true } }}
            />
            <Input {...field('acceptedBy')} label="Accepted by" placeholder="Enter name" />
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            {student ? (
              <Button type="submit" size="lg" variant="secondary" disabled={formik.isSubmitting || !formik.dirty}>
                <Pencil />
                {formik.isSubmitting ? 'Updating…' : 'Update'}
              </Button>
            ) : (
              <Button type="submit" size="lg" disabled={formik.isSubmitting}>
                <Save />
                {formik.isSubmitting ? 'Saving…' : 'Save'}
              </Button>
            )}
            <Button
              type="button"
              size="lg"
              variant="destructive"
              onClick={() => {
                if (student) {
                  router.push(STUDENTS_PATH)
                  return
                }
                setLookup({ state: 'idle' })
                formik.resetForm({ values: emptyForm() })
              }}
            >
              <X />
              Cancel
            </Button>
            {/* The fee receipt of a saved student, in a new window */}
            <Button
              type="button"
              size="lg"
              variant="link"
              disabled={!student}
              title={student ? undefined : 'Save the student first'}
              onClick={() => student && window.open(studentReceiptPrintPath(student.inwardId), '_blank')}
            >
              <Printer />
              Print receipt
            </Button>
          </div>

        </form>

        {/* Forms print a saved student, so they are shown only when editing */}
        {student && (
          <aside className="rounded-2xl bg-background p-5">
            <h2 className="font-heading text-base font-semibold">Forms</h2>
            <ul className="mt-3 grid gap-1 sm:grid-cols-3 xl:grid-cols-1">
              {STUDENT_FORM_LINKS.map((form) => {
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
                      onClick={() => window.open(studentFormPath(form.id, student.inwardId), '_blank')}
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

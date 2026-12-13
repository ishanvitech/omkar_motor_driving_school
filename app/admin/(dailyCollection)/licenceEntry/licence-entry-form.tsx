'use client'

import { useCallback } from 'react'
import dayjs, { type Dayjs } from 'dayjs'
import { useFormik } from 'formik'
import { Loader2, Save } from 'lucide-react'
import * as yup from 'yup'
import { Button } from '@/components/ui/button'
import { DatePicker } from '@/components/ui/date-picker'
import { Input } from '@/components/ui/input'
import { Select, type SelectOption } from '@/components/ui/select'
import { callAction } from '@/lib/actions/action-result'
import { useActionFeedback } from '@/lib/actions/use-action-feedback'
import { useInwardLookup } from '@/lib/actions/use-inward-lookup'
import { dateFieldProps, fieldProps } from '@/lib/form-fields'
import { notBefore, requiredDate, requiredPastDate, requiredText } from '@/lib/validation'
import { loadLicenceStudent, saveLicenceEntry } from '@/features/licence-entry/licence-entry.actions'
import { LICENCE_TYPES, RDL_DDL_ID } from '@/features/licence-entry/licence-entry.constants'
import { LICENCE_NO_MAX_LENGTH, licenceTypeId } from '@/features/licence-entry/licence-entry.schema'
import type { LicenceStudent } from '@/features/licence-entry/licence-entry.types'

const licenceTypeOptions: SelectOption[] = LICENCE_TYPES.map((type) => ({ label: type.name, value: String(type.id) }))

// A function, so the date of entry defaults to today each time the form is reset
const emptyForm = (inwardId = '') => ({
  inwardId,
  licenceTypeId: String(LICENCE_TYPES[0].id),
  entryDate: dayjs() as Dayjs | null,
  licenceNo: '',
  classes: [] as string[],
  issueDate: null as Dayjs | null,
  expiryDate: null as Dayjs | null,
})

const validationSchema = yup.object({
  inwardId: requiredText('Inward ID'),
  licenceTypeId: licenceTypeId(),
  entryDate: requiredPastDate('Date of entry'),
  licenceNo: requiredText('Licence no.').max(LICENCE_NO_MAX_LENGTH, `Licence no. can be at most ${LICENCE_NO_MAX_LENGTH} characters.`),
  issueDate: requiredDate('Issue date'),
  expiryDate: notBefore(requiredDate('Expiry date'), 'issueDate', 'Expiry date cannot be before issue date.'),
})

const readOnly = { htmlInput: { readOnly: true } }
const isoDate = (value: Dayjs | null) => value?.format('YYYY-MM-DD') ?? null
const formatDate = (value: string | null) => (value ? dayjs(value).format('DD/MM/YYYY') : '')

export function LicenceEntryForm({ classes, classesError }: { classes: string[]; classesError: string | null }) {
  const { handleResult } = useActionFeedback()

  const formik = useFormik({
    initialValues: emptyForm(),
    validationSchema,
    onSubmit: async (values, helpers) => {
      if (!lookup.record) {
        helpers.setFieldError('inwardId', 'Load a student first.')
        return
      }
      const result = await callAction(() =>
        saveLicenceEntry({
          inwardId: lookup.record?.inwardId,
          licenceTypeId: Number(values.licenceTypeId),
          entryDate: isoDate(values.entryDate),
          licenceNo: values.licenceNo,
          classes: values.classes,
          issueDate: isoDate(values.issueDate),
          expiryDate: isoDate(values.expiryDate),
        }),
      )
      if (handleResult(result, helpers)) {
        lookup.setRecord(null)
        helpers.resetForm({ values: emptyForm() })
      }
    },
  })

  // The classes they enrolled for are preselected, as before
  const preselectClasses = useCallback(
    (student: LicenceStudent) => {
      formik.setFieldValue('classes', student.classes.filter((name) => classes.includes(name)), false)
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [classes],
  )
  const lookup = useInwardLookup(formik, 'inwardId', (inwardId) => loadLicenceStudent({ inwardId }), preselectClasses)
  const student = lookup.record
  const { issueDate, expiryDate } = formik.values

  const classOptions: SelectOption[] = classes.map((name) => ({ label: name, value: name }))
  const rdlDdlWarning =
    student && !student.rdlDdl && Number(formik.values.licenceTypeId) === RDL_DDL_ID
      ? 'This student did not register for RDL/DDL.'
      : undefined
  const typeField = fieldProps(formik, 'licenceTypeId')

  return (
    <>
      <div className="eyebrow">Daily Collection</div>
      <h1 className="mt-1 font-heading text-2xl font-bold tracking-tight">Licence Entry</h1>

      <form onSubmit={formik.handleSubmit} noValidate className="mt-6 rounded-2xl bg-background p-5">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Input
            {...fieldProps(formik, 'inwardId')}
            {...lookup.inputProps}
            size="sm"
            label="Inward ID"
            placeholder="Type inward ID to load the student"
            required
            autoFocus
            slotProps={{
              input: {
                endAdornment: lookup.loading && <Loader2 className="size-4 shrink-0 animate-spin text-muted-foreground" />,
              },
            }}
          />
          {/* Filled from the inward ID */}
          <Input size="sm" label="First name" value={student?.firstName ?? ''} placeholder="—" slotProps={readOnly} />
          <Input size="sm" label="Middle name" value={student?.middleName ?? ''} placeholder="—" slotProps={readOnly} />
          <Input size="sm" label="Last name" value={student?.lastName ?? ''} placeholder="—" slotProps={readOnly} />
          <Input size="sm" label="Birth date" value={formatDate(student?.birthDate ?? null)} placeholder="—" slotProps={readOnly} />

          <Select
            {...typeField}
            size="sm"
            label="Licence type"
            options={licenceTypeOptions}
            required
            error={typeField.error || Boolean(rdlDdlWarning)}
            helperText={typeField.helperText || rdlDdlWarning}
          />
          <DatePicker
            {...dateFieldProps(formik, 'entryDate')}
            size="sm"
            format="DD/MM/YYYY"
            topLabel="Date of entry"
            required
            disableFuture
          />
          <Input
            {...fieldProps(formik, 'licenceNo')}
            size="sm"
            label="Licence no."
            placeholder="Enter licence no."
            required
            slotProps={{ htmlInput: { maxLength: LICENCE_NO_MAX_LENGTH } }}
          />
          <Select
            {...fieldProps(formik, 'classes')}
            size="sm"
            label="Class"
            multiple
            options={classOptions}
            error={Boolean(classesError)}
            helperText={classesError ?? undefined}
          />
          <DatePicker
            {...dateFieldProps(formik, 'issueDate')}
            size="sm"
            format="DD/MM/YYYY"
            topLabel="Issue date"
            required
            maxDate={expiryDate ?? undefined}
          />
          <DatePicker
            {...dateFieldProps(formik, 'expiryDate')}
            size="sm"
            format="DD/MM/YYYY"
            topLabel="Expiry date"
            required
            minDate={issueDate ?? undefined}
          />
        </div>

        <div className="mt-4 flex justify-start">
          <Button type="submit" size="lg" disabled={!student || formik.isSubmitting || lookup.loading}>
            <Save />
            {formik.isSubmitting ? 'Saving…' : 'Save'}
          </Button>
        </div>
      </form>
    </>
  )
}

'use client'

import dayjs, { type Dayjs } from 'dayjs'
import { useFormik } from 'formik'
import { BadgeCheck, Loader2 } from 'lucide-react'
import * as yup from 'yup'
import { Button } from '@/components/ui/button'
import { DatePicker } from '@/components/ui/date-picker'
import { Input } from '@/components/ui/input'
import { Select, type SelectOption } from '@/components/ui/select'
import { callAction } from '@/lib/actions/action-result'
import { useActionFeedback } from '@/lib/actions/use-action-feedback'
import { useInwardLookup } from '@/lib/actions/use-inward-lookup'
import { dateFieldProps, fieldProps } from '@/lib/form-fields'
import { requiredPastDate, requiredText } from '@/lib/validation'
import { loadLicenceIssueStudent, saveLicenceIssue } from '@/features/licence-issue/licence-issue.actions'
import type { StudentLicence } from '@/features/licence-issue/licence-issue.types'

// A function, so the issue date defaults to today each time the form is reset
const emptyForm = (inwardId = '') => ({
  inwardId,
  licenceId: '',
  issuedOn: dayjs() as Dayjs | null,
})

const validationSchema = yup.object({
  inwardId: requiredText('Inward ID'),
  licenceId: yup.string().required('Select the licence to issue.'),
  issuedOn: requiredPastDate('Issue date'),
})

const readOnly = { htmlInput: { readOnly: true } }
const formatDate = (value: string | null) => (value ? dayjs(value).format('DD/MM/YYYY') : '')
const licenceLabel = (licence: StudentLicence) =>
  `${licence.licenceType}: ${licence.licenceNo}${licence.classes ? ` (${licence.classes})` : ''}`

export default function LicenceIssuePage() {
  const { handleResult } = useActionFeedback()

  const formik = useFormik({
    initialValues: emptyForm(),
    validationSchema,
    onSubmit: async (values, helpers) => {
      if (!lookup.record) return
      const result = await callAction(() =>
        saveLicenceIssue({
          inwardId: lookup.record?.inwardId,
          licenceId: Number(values.licenceId),
          issuedOn: values.issuedOn?.format('YYYY-MM-DD') ?? null,
        }),
      )
      handleResult(result, helpers)
      if (result.success) {
        // Same student, with the licence now shown as issued
        lookup.setRecord(result.data)
        helpers.resetForm({ values: emptyForm(String(result.data.inwardId)) })
      }
    },
  })

  // A single licence waiting to be issued is chosen straight away
  const lookup = useInwardLookup(formik, 'inwardId', (inwardId) => loadLicenceIssueStudent({ inwardId }), (student) => {
    const waiting = student.licences.filter((licence) => !licence.issued)
    formik.setFieldValue('licenceId', waiting.length === 1 ? String(waiting[0].id) : '', false)
  })
  const student = lookup.record
  const waiting = student?.licences.filter((licence) => !licence.issued) ?? []
  const issued = student?.licences.filter((licence) => licence.issued) ?? []
  const licenceOptions: SelectOption[] = waiting.map((licence) => ({ label: licenceLabel(licence), value: String(licence.id) }))
  const licenceField = fieldProps(formik, 'licenceId')
  const hasBalance = student !== null && student.balanceAmount > 0

  return (
    <>
      <div className="eyebrow">Issues</div>
      <h1 className="mt-1 font-heading text-2xl font-bold tracking-tight">Licence Issue</h1>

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
          <Input
            size="sm"
            label="Balance amount"
            value={student?.balanceAmount ?? ''}
            placeholder="—"
            slotProps={readOnly}
            error={hasBalance}
            helperText={hasBalance ? 'Fees are still due; collect them on Receipt From Student.' : undefined}
          />

          <Select
            {...licenceField}
            size="sm"
            label="Licence type"
            options={licenceOptions}
            required
            disabled={!waiting.length}
            placeholder={student ? 'No licence is waiting to be issued' : 'Load a student first'}
            helperText={
              licenceField.helperText ??
              (student && !waiting.length ? 'Enter the licence on Licence Entry before issuing it.' : undefined)
            }
          />
          <DatePicker
            {...dateFieldProps(formik, 'issuedOn')}
            size="sm"
            format="DD/MM/YYYY"
            topLabel="Issue date"
            required
            disableFuture
          />
        </div>

        {issued.length > 0 && (
          <div className="mt-4 text-sm text-muted-foreground">
            <div className="font-medium text-foreground">Already issued</div>
            <ul className="mt-1 list-inside list-disc">
              {issued.map((licence) => (
                <li key={licence.id}>
                  {licenceLabel(licence)}
                  {licence.issuedOn && ` on ${formatDate(licence.issuedOn)}`}
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="mt-4 flex justify-start">
          <Button type="submit" size="lg" disabled={!waiting.length || formik.isSubmitting || lookup.loading}>
            <BadgeCheck />
            {formik.isSubmitting ? 'Issuing…' : 'Issue licence'}
          </Button>
        </div>
      </form>
    </>
  )
}

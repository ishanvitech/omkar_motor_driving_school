'use client'

import dayjs, { type Dayjs } from 'dayjs'
import { useFormik } from 'formik'
import { BadgeCheck, Loader2 } from 'lucide-react'
import * as yup from 'yup'
import { Button } from '@/components/ui/button'
import { DatePicker } from '@/components/ui/date-picker'
import { Input } from '@/components/ui/input'
import { callAction } from '@/lib/actions/action-result'
import { useActionFeedback } from '@/lib/actions/use-action-feedback'
import { useInwardLookup } from '@/lib/actions/use-inward-lookup'
import { dateFieldProps, fieldProps } from '@/lib/form-fields'
import { requiredPastDate, requiredText } from '@/lib/validation'
import { loadVehicleInward } from '@/features/vehicle-entry/vehicle-entry.actions'
import { saveVehicleIssue } from '@/features/vehicle-issue/vehicle-issue.actions'
import { ISSUED_TO_MAX_LENGTH, issuedTo } from '@/features/vehicle-issue/vehicle-issue.schema'

// A function, so the issue date defaults to today each time the form is reset
const emptyForm = (inwardId = '') => ({
  inwardId,
  issuedTo: '',
  issuedOn: dayjs() as Dayjs | null,
})

const validationSchema = yup.object({
  inwardId: requiredText('Inward ID'),
  issuedTo: issuedTo(),
  issuedOn: requiredPastDate('Issue date'),
})

const readOnly = { htmlInput: { readOnly: true } }
const formatDate = (value: string | null) => (value ? dayjs(value).format('DD/MM/YYYY') : '')

export default function VehicleIssuePage() {
  const { handleResult } = useActionFeedback()

  const formik = useFormik({
    initialValues: emptyForm(),
    validationSchema,
    onSubmit: async (values, helpers) => {
      if (!lookup.record) return
      const result = await callAction(() =>
        saveVehicleIssue({
          inwardId: lookup.record?.inwardId,
          issuedTo: values.issuedTo,
          issuedOn: values.issuedOn?.format('YYYY-MM-DD') ?? null,
        }),
      )
      handleResult(result, helpers)
      if (result.success) {
        // Shown as issued until another inward ID is typed
        lookup.setRecord(result.data)
        helpers.resetForm({ values: emptyForm(String(result.data.inwardId)) })
      }
    },
  })

  const lookup = useInwardLookup(formik, 'inwardId', (inwardId) => loadVehicleInward({ inwardId }))
  const vehicle = lookup.record
  const canIssue = vehicle !== null && vehicle.entered && !vehicle.issued
  const status = !vehicle
    ? undefined
    : vehicle.issued
      ? `Already issued${vehicle.issuedTo ? ` to ${vehicle.issuedTo}` : ''}${vehicle.issuedOn ? ` on ${formatDate(vehicle.issuedOn)}` : ''}.`
      : !vehicle.entered
        ? 'Not entered yet; enter it on Vehicle Entry first.'
        : undefined
  const show = (label: string, value: string | number | undefined) => (
    <Input size="sm" label={label} value={value ?? ''} placeholder="—" slotProps={readOnly} />
  )
  const inwardField = fieldProps(formik, 'inwardId')

  return (
    <>
      <div className="eyebrow">Issues</div>
      <h1 className="mt-1 font-heading text-2xl font-bold tracking-tight">Vehicle Issue</h1>

      <form onSubmit={formik.handleSubmit} noValidate className="mt-6 rounded-2xl bg-background p-5">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Input
            {...inwardField}
            {...lookup.inputProps}
            size="sm"
            label="Inward ID"
            placeholder="Type inward ID to load the vehicle"
            required
            autoFocus
            helperText={inwardField.helperText ?? status}
            slotProps={{
              input: {
                endAdornment: lookup.loading && <Loader2 className="size-4 shrink-0 animate-spin text-muted-foreground" />,
              },
            }}
          />
          {/* Filled from the inward ID */}
          {show('Vehicle no.', vehicle?.vehicleNo)}
          {show('Class', vehicle?.vehicleClass)}
          {show('Date of work', formatDate(vehicle?.dateOfWork ?? null))}
          {show('Name', vehicle?.name)}
          {show('Address', vehicle?.address)}
          {show('Phone no.', vehicle?.phoneNo)}
          {show('Total amount', vehicle?.totalAmount)}
          {show('Paid amount', vehicle?.paidAmount)}
          {show('Balance amount', vehicle?.balanceAmount)}
          {show('Type of work', vehicle?.typeOfWork)}
          {show('Document submitted', vehicle?.documentsSubmitted)}
          {show('Pending reason', vehicle?.pendingReason)}

          <Input
            {...fieldProps(formik, 'issuedTo')}
            size="sm"
            label="Issued to"
            placeholder={canIssue ? 'Who collected the papers' : '—'}
            required
            disabled={!canIssue}
            slotProps={{ htmlInput: { maxLength: ISSUED_TO_MAX_LENGTH } }}
          />
          <DatePicker
            {...dateFieldProps(formik, 'issuedOn')}
            size="sm"
            format="DD/MM/YYYY"
            topLabel="Issue date"
            required
            disableFuture
            disabled={!canIssue}
          />
        </div>

        <div className="mt-4 flex justify-start">
          <Button type="submit" size="lg" disabled={!canIssue || formik.isSubmitting || lookup.loading}>
            <BadgeCheck />
            {formik.isSubmitting ? 'Issuing…' : 'Issue'}
          </Button>
        </div>
      </form>
    </>
  )
}

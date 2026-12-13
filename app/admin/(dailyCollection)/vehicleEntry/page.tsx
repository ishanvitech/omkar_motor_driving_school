'use client'

import dayjs from 'dayjs'
import { useFormik } from 'formik'
import { ClipboardCheck, Loader2 } from 'lucide-react'
import * as yup from 'yup'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { callAction } from '@/lib/actions/action-result'
import { useActionFeedback } from '@/lib/actions/use-action-feedback'
import { useInwardLookup } from '@/lib/actions/use-inward-lookup'
import { fieldProps } from '@/lib/form-fields'
import { requiredText } from '@/lib/validation'
import { loadVehicleInward, saveVehicleEntry } from '@/features/vehicle-entry/vehicle-entry.actions'

const validationSchema = yup.object({ inwardId: requiredText('Inward ID') })

const readOnly = { htmlInput: { readOnly: true } }
const formatDate = (value: string | null) => (value ? dayjs(value).format('DD/MM/YYYY') : '')

export default function VehicleEntryPage() {
  const { handleResult } = useActionFeedback()

  const formik = useFormik({
    initialValues: { inwardId: '' },
    validationSchema,
    onSubmit: async (_, helpers) => {
      if (!lookup.record) return
      const inwardId = lookup.record.inwardId
      const result = await callAction(() => saveVehicleEntry({ inwardId }))
      handleResult(result, helpers)
      // Shown as entered until another inward ID is typed
      if (result.success) lookup.setRecord(result.data)
    },
  })

  const lookup = useInwardLookup(formik, 'inwardId', (inwardId) => loadVehicleInward({ inwardId }))
  const vehicle = lookup.record
  const status = !vehicle ? undefined : vehicle.issued ? 'Already issued.' : vehicle.entered ? 'Already entered.' : undefined
  const show = (label: string, value: string | number | undefined) => (
    <Input size="sm" label={label} value={value ?? ''} placeholder="—" slotProps={readOnly} />
  )

  return (
    <>
      <div className="eyebrow">Daily Collection</div>
      <h1 className="mt-1 font-heading text-2xl font-bold tracking-tight">Vehicle Entry</h1>

      <form onSubmit={formik.handleSubmit} noValidate className="mt-6 rounded-2xl bg-background p-5">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Input
            {...fieldProps(formik, 'inwardId')}
            {...lookup.inputProps}
            size="sm"
            label="Inward ID"
            placeholder="Type inward ID to load the vehicle"
            required
            autoFocus
            helperText={fieldProps(formik, 'inwardId').helperText ?? status}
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
        </div>

        <div className="mt-4 flex justify-start">
          <Button
            type="submit"
            size="lg"
            disabled={!vehicle || vehicle.entered || vehicle.issued || formik.isSubmitting || lookup.loading}
          >
            <ClipboardCheck />
            {formik.isSubmitting ? 'Saving…' : 'Collect'}
          </Button>
        </div>
      </form>
    </>
  )
}

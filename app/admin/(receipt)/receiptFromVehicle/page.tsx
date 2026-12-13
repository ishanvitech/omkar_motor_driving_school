'use client'

import dayjs, { type Dayjs } from 'dayjs'
import { useFormik } from 'formik'
import { Loader2, Printer, Save } from 'lucide-react'
import * as yup from 'yup'
import { Button } from '@/components/ui/button'
import { DatePicker } from '@/components/ui/date-picker'
import { Input } from '@/components/ui/input'
import { callAction } from '@/lib/actions/action-result'
import { useActionFeedback } from '@/lib/actions/use-action-feedback'
import { useInwardLookup } from '@/lib/actions/use-inward-lookup'
import { dateFieldProps, fieldProps } from '@/lib/form-fields'
import { requiredPastDate, requiredText } from '@/lib/validation'
import { receiptPaidAmount } from '@/features/student-receipt/student-receipt.schema'
import { loadVehicleAccount, saveVehicleReceipt } from '@/features/vehicle-receipt/vehicle-receipt.actions'
import { vehicleReceiptPrintPath } from '@/features/vehicle-receipt/vehicle-receipt.constants'

// A function, so the received date defaults to today each time the form is reset
const emptyForm = (inwardId = '') => ({
  inwardId,
  receivedOn: dayjs() as Dayjs | null,
  // Formik stores number inputs as numbers once filled in
  paidAmount: '' as number | '',
})

const readOnly = { htmlInput: { readOnly: true } }
const formatDate = (value: string | null) => (value ? dayjs(value).format('DD/MM/YYYY') : '')

export default function ReceiptFromVehiclePage() {
  const { handleResult } = useActionFeedback()

  const formik = useFormik({
    initialValues: emptyForm(),
    // Rebuilt with the loaded balance, so the paid amount is checked against it before saving
    validationSchema: () =>
      yup.object({
        inwardId: requiredText('Inward ID'),
        receivedOn: requiredPastDate('Date fees received on'),
        paidAmount: lookup.record
          ? receiptPaidAmount().max(
              lookup.record.balanceAmount,
              `Paid amount cannot be more than the balance of ${lookup.record.balanceAmount}.`,
            )
          : receiptPaidAmount(),
      }),
    onSubmit: async (values, helpers) => {
      if (!lookup.record) return
      const result = await callAction(() =>
        saveVehicleReceipt({
          inwardId: lookup.record?.inwardId,
          receivedOn: values.receivedOn?.format('YYYY-MM-DD') ?? null,
          paidAmount: values.paidAmount,
        }),
      )
      handleResult(result, helpers)
      if (result.success) {
        // Same vehicle, with the new balance, ready for another receipt or the print
        lookup.setRecord(result.data)
        helpers.resetForm({ values: emptyForm(String(result.data.inwardId)) })
      }
    },
  })

  const lookup = useInwardLookup(formik, 'inwardId', (inwardId) => loadVehicleAccount({ inwardId }))
  const vehicle = lookup.record
  const fullyPaid = vehicle !== null && vehicle.balanceAmount <= 0
  const canSave = vehicle !== null && !fullyPaid
  const show = (label: string, value: string | number | undefined, helperText?: string) => (
    <Input size="sm" label={label} value={value ?? ''} placeholder="—" slotProps={readOnly} helperText={helperText} />
  )

  return (
    <>
      <div className="eyebrow">Receipt</div>
      <h1 className="mt-1 font-heading text-2xl font-bold tracking-tight">Receipt From Vehicle</h1>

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
            slotProps={{
              input: {
                endAdornment: lookup.loading && <Loader2 className="size-4 shrink-0 animate-spin text-muted-foreground" />,
              },
            }}
          />
          <DatePicker
            {...dateFieldProps(formik, 'receivedOn')}
            size="sm"
            topLabel="Date fees received on"
            format="DD/MM/YYYY"
            required
            disableFuture
            minDate={vehicle?.dateOfWork ? dayjs(vehicle.dateOfWork) : undefined}
          />
          <div className="hidden lg:block" />

          {/* Filled from the inward ID */}
          {show('Name', vehicle?.name)}
          {show('Vehicle no.', vehicle?.vehicleNo)}
          {show('Date of work', formatDate(vehicle?.dateOfWork ?? null))}
          {show('Total amount', vehicle?.totalAmount)}
          {show('Already paid', vehicle?.paidAmount)}
          {show('Balance amount', vehicle?.balanceAmount, fullyPaid ? 'Fees are fully paid; nothing is left to receive.' : undefined)}

          <Input
            {...fieldProps(formik, 'paidAmount')}
            size="sm"
            type="number"
            label="Paid amount"
            placeholder={canSave ? 'Enter paid amount' : 'Load a vehicle first'}
            required
            disabled={!canSave}
            slotProps={{ htmlInput: { min: 0, max: vehicle?.balanceAmount, step: 'any' } }}
          />
        </div>

        <div className="mt-4 flex flex-wrap justify-start gap-2">
          {/* The receipt for the loaded vehicle, with every payment so far, in a new window */}
          <Button
            type="button"
            size="lg"
            variant="outline"
            disabled={!vehicle || lookup.loading}
            title={vehicle ? undefined : 'Load a vehicle first'}
            onClick={() => vehicle && window.open(vehicleReceiptPrintPath(vehicle.inwardId), '_blank')}
          >
            <Printer />
            Receipt Print
          </Button>
          <Button type="submit" size="lg" disabled={!canSave || formik.isSubmitting || lookup.loading}>
            <Save />
            {formik.isSubmitting ? 'Saving…' : 'Save'}
          </Button>
        </div>
      </form>
    </>
  )
}

'use client'

import { useEffect, useRef, useState } from 'react'
import dayjs, { type Dayjs } from 'dayjs'
import { useFormik } from 'formik'
import { Loader2, Printer, Save } from 'lucide-react'
import * as yup from 'yup'
import { Button } from '@/components/ui/button'
import { DatePicker } from '@/components/ui/date-picker'
import { Input } from '@/components/ui/input'
import { callAction } from '@/lib/actions/action-result'
import { useActionFeedback } from '@/lib/actions/use-action-feedback'
import { dateFieldProps, fieldProps } from '@/lib/form-fields'
import { requiredPastDate, requiredText } from '@/lib/validation'
import { loadStudentAccount, saveStudentReceipt } from '@/features/student-receipt/student-receipt.actions'
import { studentReceiptPrintPath } from '@/features/student-receipt/student-receipt.constants'
import { receiptPaidAmount } from '@/features/student-receipt/student-receipt.schema'
import type { StudentAccount } from '@/features/student-receipt/student-receipt.types'

// A function, so the received date defaults to today each time the form is reset
const emptyForm = (inwardId = '') => ({
  inwardId,
  receivedOn: dayjs() as Dayjs | null,
  // Formik stores number inputs as numbers once filled in
  paidAmount: '' as number | '',
})

/** How long typing must pause before the inward ID is looked up */
const LOOKUP_DELAY_MS = 700

const readOnly = { htmlInput: { readOnly: true } }
const formatDate = (value: string | null) => (value ? dayjs(value).format('DD/MM/YYYY') : '')

export default function ReceiptFromStudentPage() {
  const { handleResult } = useActionFeedback()
  // The student loaded for the inward ID in the form; null until one is loaded
  const [account, setAccount] = useState<StudentAccount | null>(null)
  const [loading, setLoading] = useState(false)
  // Only the latest lookup may fill the form, even if an older one answers later
  const latestLookup = useRef(0)
  const lookupTimer = useRef<ReturnType<typeof setTimeout>>(undefined)

  const formik = useFormik({
    initialValues: emptyForm(),
    // Rebuilt with the loaded balance, so the paid amount is checked against it before saving
    validationSchema: yup.object({
      inwardId: requiredText('Inward ID'),
      receivedOn: requiredPastDate('Date fees received on'),
      paidAmount: account
        ? receiptPaidAmount().max(account.balanceAmount, `Paid amount cannot be more than the balance of ${account.balanceAmount}.`)
        : receiptPaidAmount(),
    }),
    onSubmit: async (values, helpers) => {
      if (!account) return
      const result = await callAction(() =>
        saveStudentReceipt({
          inwardId: account.inwardId,
          receivedOn: values.receivedOn?.format('YYYY-MM-DD') ?? null,
          paidAmount: values.paidAmount,
        }),
      )
      handleResult(result, helpers)
      if (result.success) {
        // Same student, with the new balance, ready for another receipt
        setAccount(result.data)
        helpers.resetForm({ values: emptyForm(String(result.data.inwardId)) })
      }
    },
  })

  // Stop a pending lookup when leaving the page
  useEffect(() => () => clearTimeout(lookupTimer.current), [])

  async function loadAccount(value: string) {
    clearTimeout(lookupTimer.current)
    const inwardId = value.trim()
    // Already showing this student
    if (account && String(account.inwardId) === inwardId) return
    if (!/^\d+$/.test(inwardId)) {
      formik.setFieldTouched('inwardId', true, false)
      formik.setFieldError('inwardId', inwardId ? 'Enter a valid inward ID.' : 'Enter an inward ID.')
      return
    }

    const lookup = ++latestLookup.current
    setLoading(true)
    const result = await callAction(() => loadStudentAccount({ inwardId }))
    if (lookup !== latestLookup.current) return
    setLoading(false)
    handleResult(result, formik)
    if (result.success) setAccount(result.data)
  }

  function handleInwardIdChange(event: React.ChangeEvent<HTMLInputElement>) {
    formik.handleChange(event)
    const value = event.target.value
    // The shown student belongs to the old ID; a pending lookup is for it too
    if (account && value.trim() !== String(account.inwardId)) setAccount(null)
    latestLookup.current++
    setLoading(false)
    // Look the student up once typing pauses, not on every key
    clearTimeout(lookupTimer.current)
    if (value.trim()) lookupTimer.current = setTimeout(() => loadAccount(value), LOOKUP_DELAY_MS)
  }

  const inwardIdField = fieldProps(formik, 'inwardId')
  const fullyPaid = account !== null && account.balanceAmount <= 0
  const canSave = account !== null && !fullyPaid

  return (
    <>
      <div className="eyebrow">Receipt</div>
      <h1 className="mt-1 font-heading text-2xl font-bold tracking-tight">Receipt From Student</h1>

      <form onSubmit={formik.handleSubmit} noValidate className="mt-6 rounded-2xl bg-background p-5">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Input
            {...inwardIdField}
            onChange={handleInwardIdChange}
            onKeyDown={(event) => {
              // Enter looks the student up straight away instead of submitting the form
              if (event.key === 'Enter') {
                event.preventDefault()
                loadAccount(formik.values.inwardId)
              }
            }}
            size="sm"
            label="Inward ID"
            placeholder="Type inward ID to load the student"
            inputMode="numeric"
            required
            autoFocus
            slotProps={{
              input: {
                endAdornment: loading && <Loader2 className="size-4 shrink-0 animate-spin text-muted-foreground" />,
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
            minDate={account?.enrollmentDate ? dayjs(account.enrollmentDate) : undefined}
          />
          <div className="hidden lg:block" />

          {/* Filled from the inward ID */}
          <Input size="sm" label="First name" value={account?.firstName ?? ''} placeholder="—" slotProps={readOnly} />
          <Input size="sm" label="Middle name" value={account?.middleName ?? ''} placeholder="—" slotProps={readOnly} />
          <Input size="sm" label="Last name" value={account?.lastName ?? ''} placeholder="—" slotProps={readOnly} />
          <Input size="sm" label="Birth date" value={formatDate(account?.birthDate ?? null)} placeholder="—" slotProps={readOnly} />
          <Input
            size="sm"
            label="Date of enrollment"
            value={formatDate(account?.enrollmentDate ?? null)}
            placeholder="—"
            slotProps={readOnly}
          />
          <div className="hidden lg:block" />

          <Input size="sm" label="Total amount" value={account?.totalAmount ?? ''} placeholder="—" slotProps={readOnly} />
          <Input size="sm" label="Already paid" value={account?.paidAmount ?? ''} placeholder="—" slotProps={readOnly} />
          <Input
            size="sm"
            label="Balance amount"
            value={account?.balanceAmount ?? ''}
            placeholder="—"
            slotProps={readOnly}
            helperText={fullyPaid ? 'Fees are fully paid; nothing is left to receive.' : undefined}
          />

          <Input
            {...fieldProps(formik, 'paidAmount')}
            size="sm"
            type="number"
            label="Paid amount"
            placeholder={canSave ? 'Enter paid amount' : 'Load a student first'}
            required
            disabled={!canSave}
            slotProps={{ htmlInput: { min: 0, max: account?.balanceAmount, step: 'any' } }}
          />
        </div>

        <div className="mt-4 flex flex-wrap justify-start gap-2">
          {/* The receipt for the loaded student, with every payment so far, in a new window */}
          <Button
            type="button"
            size="lg"
            variant="outline"
            disabled={!account || loading}
            title={account ? undefined : 'Load a student first'}
            onClick={() => account && window.open(studentReceiptPrintPath(account.inwardId), '_blank')}
          >
            <Printer />
            Receipt Print
          </Button>
          <Button type="submit" size="lg" disabled={!canSave || formik.isSubmitting || loading}>
            <Save />
            {formik.isSubmitting ? 'Saving…' : 'Save'}
          </Button>
        </div>
      </form>
    </>
  )
}

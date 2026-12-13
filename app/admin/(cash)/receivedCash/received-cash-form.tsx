'use client'

import { useState } from 'react'
import dayjs, { type Dayjs } from 'dayjs'
import { useFormik } from 'formik'
import { Plus, Save } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { DatePicker } from '@/components/ui/date-picker'
import { Input } from '@/components/ui/input'
import { Select, type SelectOption } from '@/components/ui/select'
import { callAction } from '@/lib/actions/action-result'
import { useActionFeedback } from '@/lib/actions/use-action-feedback'
import { dateFieldProps, fieldProps } from '@/lib/form-fields'
import type { CashParty } from '@/features/cash-party/cash-party.types'
import type { InwardType } from '@/features/inward-type/inward-type.types'
import { saveReceivedCash } from '@/features/received-cash/received-cash.actions'
import { RECEIVED_CASH_WORK_MAX_LENGTH, receivedCashFormSchema } from '@/features/received-cash/received-cash.schema'
import { AddPartyDialog } from './add-party-dialog'

/** Parties and cash types are both { id, name } rows; the Select wants string values */
const toOption = (row: { id: number; name: string }): SelectOption => ({ label: row.name, value: String(row.id) })

// A function, so the date defaults to today each time the form is reset
const emptyForm = (receivedFrom: string, cashType: string) => ({
  // `cashfrommaster.id` of the selected party, as a string for the Select
  receivedFrom,
  // `inwardtypemaster.InwardTypeID`, as a string for the Select
  cashType,
  receivedDate: dayjs() as Dayjs | null,
  // Formik stores number inputs as numbers once filled in
  amount: '' as number | '',
  typeOfWork: '',
})

interface ReceivedCashFormProps {
  parties: CashParty[]
  /** Set when the party list could not be loaded */
  partiesError: string | null
  inwardTypes: InwardType[]
  /** Set when the cash types could not be loaded */
  inwardTypesError: string | null
}

export function ReceivedCashForm({ parties, partiesError, inwardTypes, inwardTypesError }: ReceivedCashFormProps) {
  // Starts with the server's list; parties added from the popup are appended without a reload
  const [partyOptions, setPartyOptions] = useState(() => parties.map(toOption))
  const cashTypeOptions = inwardTypes.map(toOption)
  // "Cash" — first by id
  const defaultCashType = cashTypeOptions[0]?.value ?? ''
  const [addPartyOpen, setAddPartyOpen] = useState(false)
  const { handleResult } = useActionFeedback()

  const formik = useFormik({
    initialValues: emptyForm(partyOptions[0]?.value ?? '', defaultCashType),
    validationSchema: receivedCashFormSchema,
    onSubmit: async (values, helpers) => {
      const result = await callAction(() =>
        // A Dayjs doesn't survive the trip to the server; the action's schema turns the ids into numbers
        saveReceivedCash({ ...values, receivedDate: values.receivedDate!.format('YYYY-MM-DD') }),
      )
      // The success message (amount, party and inward ID) is shown as a toast.
      // Keep the party, go back to the default cash type for the next entry.
      if (handleResult(result, helpers)) helpers.resetForm({ values: emptyForm(values.receivedFrom, defaultCashType) })
    },
  })

  function handlePartyCreated(party: CashParty) {
    const option = toOption(party)
    setPartyOptions((options) =>
      [...options, option].sort((a, b) => a.label.localeCompare(b.label, 'en', { sensitivity: 'base' })),
    )
    // Select the new party straight away; that is why it was added
    formik.setFieldValue('receivedFrom', option.value)
    setAddPartyOpen(false)
  }

  const receivedFromField = fieldProps(formik, 'receivedFrom')
  // Load failure or an empty list explain themselves under the dropdown
  const receivedFromHelper =
    partiesError ??
    receivedFromField.helperText ??
    (partyOptions.length === 0 ? 'No parties yet. Use "Add new party" to create one.' : undefined)

  const cashTypeField = fieldProps(formik, 'cashType')

  return (
    <>
      <div className="eyebrow">Cash</div>
      <h1 className="mt-1 font-heading text-2xl font-bold tracking-tight">Received Cash</h1>

      <form onSubmit={formik.handleSubmit} noValidate className="mt-6 rounded-2xl bg-background p-5">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="flex items-start gap-2 sm:col-span-2 lg:col-span-1">
            <div className="min-w-0 flex-1">
              <Select
                {...receivedFromField}
                error={Boolean(partiesError) || receivedFromField.error}
                helperText={receivedFromHelper}
                size="sm"
                label="Cash received from"
                required
                displayEmpty
                options={partyOptions}
              />
            </div>
            {/* Pushed down by the label's height so it lines up with the 40px select */}
            <Button
              type="button"
              variant="outline"
              size="lg"
              className="mt-6 h-10 shrink-0 text-primary border-primary hover:bg-primary/10 focus-visible:border-primary focus-visible:ring-primary/50"
              onClick={() => setAddPartyOpen(true)}
            >
              <Plus />
              Add new party
            </Button>
          </div>
          <Select
            {...cashTypeField}
            error={Boolean(inwardTypesError) || cashTypeField.error}
            helperText={inwardTypesError ?? cashTypeField.helperText}
            size="sm"
            label="Cash type"
            required
            displayEmpty
            options={cashTypeOptions}
          />
          <DatePicker
            {...dateFieldProps(formik, 'receivedDate')}
            size="sm"
            topLabel="Cash received date"
            format="DD/MM/YYYY"
            required
            disableFuture
          />

          <Input
            {...fieldProps(formik, 'amount')}
            size="sm"
            type="number"
            label="Amount"
            placeholder="Enter amount"
            required
            slotProps={{ htmlInput: { min: 0, step: 'any' } }}
          />
          <Input
            {...fieldProps(formik, 'typeOfWork')}
            size="sm"
            label="Type of work"
            placeholder="Enter type of work"
            required
            slotProps={{ htmlInput: { maxLength: RECEIVED_CASH_WORK_MAX_LENGTH } }}
          />
        </div>

        <div className="mt-4 flex justify-start">
          <Button type="submit" size="lg" disabled={formik.isSubmitting}>
            <Save />
            {formik.isSubmitting ? 'Saving…' : 'Save'}
          </Button>
        </div>
      </form>

      {/* Outside the <form>: React events bubble through portals, so a dialog inside it
          would also submit the Received Cash form when the party is saved */}
      <AddPartyDialog
        open={addPartyOpen}
        onClose={() => setAddPartyOpen(false)}
        onCreated={handlePartyCreated}
      />
    </>
  )
}

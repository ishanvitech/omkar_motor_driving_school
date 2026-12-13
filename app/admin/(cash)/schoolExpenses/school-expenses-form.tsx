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
import type { ExpenseType } from '@/features/expense-type/expense-type.types'
import { saveSchoolExpense } from '@/features/school-expense/school-expense.actions'
import { schoolExpenseFormSchema } from '@/features/school-expense/school-expense.schema'
import { AddExpenseTypeDialog } from './add-expense-type-dialog'

const toOption = (type: ExpenseType): SelectOption => ({ label: type.name, value: String(type.id) })

// A function, so the date defaults to today each time the form is reset
const emptyForm = (expenseType: string) => ({
  // `expensemaster.ID`, as a string for the Select
  expenseType,
  expenseDate: dayjs() as Dayjs | null,
  // Formik stores number inputs as numbers once filled in
  amount: '' as number | '',
})

interface SchoolExpensesFormProps {
  expenseTypes: ExpenseType[]
  /** Set when the types of expense could not be loaded */
  expenseTypesError: string | null
}

export function SchoolExpensesForm({ expenseTypes, expenseTypesError }: SchoolExpensesFormProps) {
  // Starts with the server's list; types added from the popup are added without a reload
  const [expenseTypeOptions, setExpenseTypeOptions] = useState(() => expenseTypes.map(toOption))
  const [addTypeOpen, setAddTypeOpen] = useState(false)
  // The first type (alphabetically) is selected by default, and again after each save
  const defaultExpenseType = expenseTypeOptions[0]?.value ?? ''
  const { handleResult } = useActionFeedback()

  const formik = useFormik({
    initialValues: emptyForm(defaultExpenseType),
    validationSchema: schoolExpenseFormSchema,
    onSubmit: async (values, helpers) => {
      const result = await callAction(() =>
        // A Dayjs doesn't survive the trip to the server; the action's schema turns the type id into a number
        saveSchoolExpense({ ...values, expenseDate: values.expenseDate!.format('YYYY-MM-DD') }),
      )
      // The success message (type and amount) is shown as a toast
      if (handleResult(result, helpers)) helpers.resetForm({ values: emptyForm(defaultExpenseType) })
    },
  })

  function handleExpenseTypeCreated(expenseType: ExpenseType) {
    const option = toOption(expenseType)
    // Keep the list alphabetical, like the server's
    setExpenseTypeOptions((options) =>
      [...options, option].sort((a, b) => a.label.localeCompare(b.label, 'en', { sensitivity: 'base' })),
    )
    // Select the new type straight away; that is why it was added
    formik.setFieldValue('expenseType', option.value)
    setAddTypeOpen(false)
  }

  const expenseTypeField = fieldProps(formik, 'expenseType')
  // Load failure or an empty list explain themselves under the dropdown
  const expenseTypeHelper =
    expenseTypesError ??
    expenseTypeField.helperText ??
    (expenseTypeOptions.length === 0 ? 'No types of expense have been set up yet.' : undefined)

  return (
    <>
      <div className="eyebrow">Cash</div>
      <h1 className="mt-1 font-heading text-2xl font-bold tracking-tight">School Expenses</h1>

      <form onSubmit={formik.handleSubmit} noValidate className="mt-6 rounded-2xl bg-background p-5">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="flex items-start gap-2 sm:col-span-2 lg:col-span-1">
            <div className="min-w-0 flex-1">
              <Select
                {...expenseTypeField}
                error={Boolean(expenseTypesError) || expenseTypeField.error}
                helperText={expenseTypeHelper}
                size="sm"
                label="Type of expense"
                required
                displayEmpty
                options={expenseTypeOptions}
              />
            </div>
            {/* Pushed down by the label's height so it lines up with the 40px select */}
            <Button
              type="button"
              variant="outline"
              size="lg"
              className="mt-6 h-10 shrink-0 text-primary border-primary hover:bg-primary/10 focus-visible:border-primary focus-visible:ring-primary/50"
              onClick={() => setAddTypeOpen(true)}
            >
              <Plus />
              Add new expense type
            </Button>
          </div>
          <DatePicker
            {...dateFieldProps(formik, 'expenseDate')}
            size="sm"
            topLabel="Expense date"
            format="DD/MM/YYYY"
            required
            disableFuture
          />
          <Input
            {...fieldProps(formik, 'amount')}
            size="sm"
            type="number"
            label="Expense amount"
            placeholder="Enter expense amount"
            required
            slotProps={{ htmlInput: { min: 0, step: 'any' } }}
          />
        </div>

        <div className="mt-4 flex justify-start">
          <Button type="submit" size="lg" disabled={formik.isSubmitting}>
            <Save />
            {formik.isSubmitting ? 'Saving…' : 'Save'}
          </Button>
        </div>
      </form>

      {/* Outside the <form>: React events bubble through portals, so a popup inside it
          would also submit the School Expenses form when the type is saved */}
      <AddExpenseTypeDialog
        open={addTypeOpen}
        onClose={() => setAddTypeOpen(false)}
        onCreated={handleExpenseTypeCreated}
      />
    </>
  )
}

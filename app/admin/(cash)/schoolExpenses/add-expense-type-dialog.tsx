'use client'

import { useFormik } from 'formik'
import { Input } from '@/components/ui/input'
import { Modal } from '@/components/ui/modal'
import { callAction } from '@/lib/actions/action-result'
import { useActionFeedback } from '@/lib/actions/use-action-feedback'
import { fieldProps } from '@/lib/form-fields'
import { addExpenseType } from '@/features/expense-type/expense-type.actions'
import { createExpenseTypeSchema, EXPENSE_TYPE_NAME_MAX_LENGTH } from '@/features/expense-type/expense-type.schema'
import type { ExpenseType } from '@/features/expense-type/expense-type.types'

interface AddExpenseTypeDialogProps {
  open: boolean
  onClose: () => void
  /** Called with the saved type, so the page can add it to the dropdown and select it */
  onCreated: (expenseType: ExpenseType) => void
}

/** "New expense type" popup on the School Expenses page; saves to `expensemaster` */
export function AddExpenseTypeDialog({ open, onClose, onCreated }: AddExpenseTypeDialogProps) {
  const { handleResult } = useActionFeedback()

  const formik = useFormik({
    initialValues: { name: '' },
    // Same rules the server applies
    validationSchema: createExpenseTypeSchema,
    // The modal's focus handling blurs the autofocused field on open; errors appear from Save onwards
    validateOnBlur: false,
    onSubmit: async (values, helpers) => {
      const result = await callAction(() => addExpenseType(values))
      // On failure the popup stays open with the message, so the name can be corrected
      if (handleResult(result, helpers) && result.success) {
        helpers.resetForm()
        onCreated(result.data)
      }
    },
  })

  function handleClose() {
    // The Modal doesn't call this mid-save, so the result can't arrive after the popup is gone
    formik.resetForm()
    onClose()
  }

  return (
    <Modal
      open={open}
      title="New expense type"
      onClose={handleClose}
      onSubmit={formik.handleSubmit}
      isSubmitting={formik.isSubmitting}
    >
      <Input
        {...fieldProps(formik, 'name')}
        size="sm"
        label="Type of expense"
        placeholder="Enter type of expense"
        required
        autoFocus
        slotProps={{ htmlInput: { maxLength: EXPENSE_TYPE_NAME_MAX_LENGTH } }}
      />
    </Modal>
  )
}

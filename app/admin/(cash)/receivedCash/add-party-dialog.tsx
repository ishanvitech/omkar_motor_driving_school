'use client'

import { useFormik } from 'formik'
import { Input } from '@/components/ui/input'
import { Modal } from '@/components/ui/modal'
import { callAction } from '@/lib/actions/action-result'
import { useActionFeedback } from '@/lib/actions/use-action-feedback'
import { fieldProps } from '@/lib/form-fields'
import { addCashParty } from '@/features/cash-party/cash-party.actions'
import { CASH_PARTY_NAME_MAX_LENGTH, createCashPartySchema } from '@/features/cash-party/cash-party.schema'
import type { CashParty } from '@/features/cash-party/cash-party.types'

interface AddPartyDialogProps {
  open: boolean
  onClose: () => void
  /** Called with the saved party, so the page can add it to the dropdown and select it */
  onCreated: (party: CashParty) => void
}

/** "Add new party" popup on the Received Cash page; saves to `cashfrommaster` */
export function AddPartyDialog({ open, onClose, onCreated }: AddPartyDialogProps) {
  const { handleResult } = useActionFeedback()

  const formik = useFormik({
    initialValues: { partyName: '' },
    // Same rules the server applies
    validationSchema: createCashPartySchema,
    // The dialog's focus handling blurs the autofocused field as it opens, which would otherwise
    // show "Party name is required." before anything is typed. Errors appear from Save onwards.
    validateOnBlur: false,
    onSubmit: async (values, helpers) => {
      const result = await callAction(() => addCashParty(values))
      // On failure the dialog stays open with the message, so the user can correct the name
      if (handleResult(result, helpers) && result.success) {
        helpers.resetForm()
        onCreated(result.data)
      }
    },
  })

  function handleClose() {
    // The Modal doesn't call this mid-save, so the result can't arrive after the dialog is gone
    formik.resetForm()
    onClose()
  }

  return (
    <Modal
      open={open}
      title="Add new party"
      onClose={handleClose}
      onSubmit={formik.handleSubmit}
      isSubmitting={formik.isSubmitting}
    >
      <Input
        {...fieldProps(formik, 'partyName')}
        size="sm"
        label="Party name"
        placeholder="Enter party name"
        required
        autoFocus
        slotProps={{ htmlInput: { maxLength: CASH_PARTY_NAME_MAX_LENGTH } }}
      />
    </Modal>
  )
}

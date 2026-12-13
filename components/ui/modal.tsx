'use client'

import { useId, type FormEvent, type ReactNode } from 'react'
import { Dialog, DialogActions, DialogContent, DialogTitle } from '@mui/material'
import { Save } from 'lucide-react'
import { Button } from '@/components/ui/button'

// The one popup used across the app (forms, confirmations…).
//
// Plain content:   <Modal open title="…" onClose={…} actions={<Button>Close</Button>}>…</Modal>
// A form:          <Modal open title="…" onClose={…} onSubmit={formik.handleSubmit} isSubmitting={…}>
//                    <Input … />
//                  </Modal>
// With `onSubmit`, the content and footer are wrapped in a <form>, and Cancel + Save are shown
// unless `actions` is given.
//
// Render it outside any other <form>: React events bubble through portals, so a modal's submit
// would also submit a form it sits inside.

export interface ModalProps {
  open: boolean
  title: ReactNode
  /** Not called while `isSubmitting`, so a save's result can't arrive after the modal is gone */
  onClose: () => void
  children: ReactNode
  /** Footer buttons; replaces the default Cancel + Save of a form modal */
  actions?: ReactNode
  /** Makes the modal a form: Enter and the Save button submit it */
  onSubmit?: (event?: FormEvent<HTMLFormElement>) => void
  /** Disables closing and the buttons, and shows "Saving…" */
  isSubmitting?: boolean
  submitLabel?: string
  maxWidth?: 'xs' | 'sm' | 'md' | 'lg'
  /** Id for aria-describedby, e.g. of the message in a confirmation */
  describedById?: string
}

export function Modal({
  open,
  title,
  onClose,
  children,
  actions,
  onSubmit,
  isSubmitting = false,
  submitLabel = 'Save',
  maxWidth = 'xs',
  describedById,
}: ModalProps) {
  const close = () => !isSubmitting && onClose()
  // Unique per modal, so a confirmation opened over a form modal still labels itself correctly
  const titleId = useId()

  const footer =
    actions ??
    (onSubmit && (
      <>
        <Button type="button" variant="outline" size="lg" onClick={close} disabled={isSubmitting}>
          Cancel
        </Button>
        <Button type="submit" size="lg" disabled={isSubmitting}>
          <Save />
          {isSubmitting ? 'Saving…' : submitLabel}
        </Button>
      </>
    ))

  const body = (
    <>
      <DialogTitle id={titleId} className="flex items-center gap-2 font-heading font-bold">
        {title}
      </DialogTitle>
      {/* Top padding keeps the first field's label clear of the title */}
      <DialogContent sx={{ pt: '4px !important' }}>
        <div className="flex flex-col gap-4">{children}</div>
      </DialogContent>
      {footer && <DialogActions sx={{ px: 3, pb: 2 }}>{footer}</DialogActions>}
    </>
  )

  return (
    <Dialog
      open={open}
      onClose={close}
      fullWidth
      maxWidth={maxWidth}
      aria-labelledby={titleId}
      aria-describedby={describedById}
    >
      {onSubmit ? (
        <form onSubmit={onSubmit} noValidate>
          {body}
        </form>
      ) : (
        body
      )}
    </Dialog>
  )
}

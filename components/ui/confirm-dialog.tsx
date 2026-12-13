'use client'

import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from 'react'
import { AlertTriangle, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Modal } from '@/components/ui/modal'

// Global confirm popup, built on the shared <Modal>. Mount <ConfirmProvider> once (app/admin/layout.tsx); anywhere below it:
//
//   const confirm = useConfirm()
//   const ok = await confirm({ title: 'Delete make?', message: '…', tone: 'danger' })
//
// Pass `onConfirm` to run the action while the popup stays open with a spinner: return false
// to keep it open (e.g. the delete failed and a toast explains why), anything else closes it.

export interface ConfirmOptions {
  title: string
  message: ReactNode
  confirmLabel?: string
  cancelLabel?: string
  /** 'danger' for destructive actions: red button and warning icon */
  tone?: 'default' | 'danger'
  onConfirm?: () => Promise<boolean | void> | boolean | void
}

type Confirm = (options: ConfirmOptions) => Promise<boolean>

const ConfirmContext = createContext<Confirm | null>(null)

export function ConfirmProvider({ children }: { children: ReactNode }) {
  const [options, setOptions] = useState<ConfirmOptions | null>(null)
  const [isWorking, setIsWorking] = useState(false)
  // Resolves the promise returned by confirm()
  const resolveRef = useRef<(confirmed: boolean) => void>(() => {})
  const lastShown = useRef<ConfirmOptions | null>(null)

  const confirm = useCallback<Confirm>((next) => {
    // A second confirm while one is open answers the first with "cancelled"
    resolveRef.current(false)
    setOptions(next)
    return new Promise<boolean>((resolve) => {
      resolveRef.current = resolve
    })
  }, [])

  function close(confirmed: boolean) {
    resolveRef.current(confirmed)
    resolveRef.current = () => {}
    setOptions(null)
  }

  async function handleConfirm() {
    if (!options?.onConfirm) return close(true)
    setIsWorking(true)
    try {
      const result = await options.onConfirm()
      if (result !== false) close(true)
    } finally {
      setIsWorking(false)
    }
  }

  // The last options stay rendered while the modal fades out, so it doesn't go blank as it closes
  const shown = options ?? lastShown.current
  if (options) lastShown.current = options
  const danger = shown?.tone === 'danger'

  return (
    <ConfirmContext.Provider value={confirm}>
      {children}
      <Modal
        open={options !== null}
        title={
          <>
            {danger && <AlertTriangle className="size-5 shrink-0 text-red-600" aria-hidden />}
            {shown?.title}
          </>
        }
        // Not dismissable while the action runs, so its result can't arrive after the popup is gone
        onClose={() => close(false)}
        isSubmitting={isWorking}
        describedById="confirm-dialog-message"
        actions={
          <>
            <Button type="button" variant="outline" size="lg" onClick={() => close(false)} disabled={isWorking}>
              {shown?.cancelLabel ?? 'Cancel'}
            </Button>
            <Button
              type="button"
              size="lg"
              onClick={handleConfirm}
              disabled={isWorking}
              // Focus the safe choice for destructive actions, so Enter doesn't delete by accident
              autoFocus={!danger}
              className={danger ? 'bg-red-600 text-white hover:bg-red-700' : undefined}
            >
              {isWorking && <Loader2 className="animate-spin" aria-hidden />}
              {isWorking ? 'Please wait…' : (shown?.confirmLabel ?? 'Confirm')}
            </Button>
          </>
        }
      >
        <div id="confirm-dialog-message" className="text-sm text-muted-foreground">
          {shown?.message}
        </div>
      </Modal>
    </ConfirmContext.Provider>
  )
}

export function useConfirm() {
  const confirm = useContext(ConfirmContext)
  if (!confirm) throw new Error('useConfirm must be used inside <ConfirmProvider>.')
  return confirm
}

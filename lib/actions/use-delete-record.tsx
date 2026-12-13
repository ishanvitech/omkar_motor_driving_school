'use client'

import { useRouter } from 'next/navigation'
import { useConfirm } from '@/components/ui/confirm-dialog'
import { callAction, type ActionResult } from './action-result'
import { useActionFeedback } from './use-action-feedback'

interface DeleteRecordOptions<T extends { id: number }> {
  /** "Make", "Type of work"… — used in the confirm popup title */
  label: string
  /** How a row is named in the popup, e.g. row => row.name */
  rowLabel: (row: T) => string
  deleteAction: (input: { id: number }) => Promise<ActionResult<unknown>>
  /** Extra sentence for the popup, e.g. what else is affected */
  note?: string
}

/**
 * Returns the handler for a DataTable's `onDelete`: asks in the global confirm popup, runs the
 * delete action, shows the result as a toast and refreshes the list. The popup closes either way;
 * the toast explains a failure (e.g. "used by 4,699 students").
 */
export function useDeleteRecord<T extends { id: number }>({ label, rowLabel, deleteAction, note }: DeleteRecordOptions<T>) {
  const router = useRouter()
  const confirm = useConfirm()
  const { handleResult } = useActionFeedback()

  return (row: T) =>
    confirm({
      title: `Delete ${label.toLowerCase()}?`,
      message: (
        <>
          <strong>&ldquo;{rowLabel(row)}&rdquo;</strong> will be permanently deleted. This can&apos;t be undone.
          {note && <span className="mt-2 block">{note}</span>}
        </>
      ),
      confirmLabel: 'Delete',
      tone: 'danger',
      onConfirm: async () => {
        const result = await callAction(() => deleteAction({ id: row.id }))
        // Also refresh when it was already gone, so the stale row disappears
        if (handleResult(result) || (!result.success && result.code === 'NOT_FOUND')) router.refresh()
      },
    })
}

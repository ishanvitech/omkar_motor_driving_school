'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useFormik } from 'formik'
import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import DataTable, { type DataTableColumn } from '@/components/ui/datatable'
import { Input } from '@/components/ui/input'
import { Modal } from '@/components/ui/modal'
import { Select } from '@/components/ui/select'
import { callAction } from '@/lib/actions/action-result'
import { useActionFeedback } from '@/lib/actions/use-action-feedback'
import { useDeleteRecord } from '@/lib/actions/use-delete-record'
import { fieldProps } from '@/lib/form-fields'
import { addBranch, deleteBranch, updateBranch } from '@/features/branch/branch.actions'
import { createBranchSchema, BRANCH_NAME_MAX_LENGTH } from '@/features/branch/branch.schema'
import type { Branch } from '@/features/branch/branch.types'

const columns: DataTableColumn<Branch>[] = [
  { accessorKey: 'id', header: 'ID', size: 90 },
  { accessorKey: 'name', header: 'Branch name' },
]

export function BranchesPage({ rows, companyName }: { rows: Branch[]; companyName: string }) {
  const router = useRouter()
  const { handleResult } = useActionFeedback()
  const [modalOpen, setModalOpen] = useState(false)
  // The row being edited, or null when adding. Kept while the modal fades out, so its title doesn't flip.
  const [editingRow, setEditingRow] = useState<Branch | null>(null)

  const formik = useFormik({
    initialValues: { name: '' },
    // Same rules the server applies
    validationSchema: createBranchSchema,
    // The modal's focus handling blurs the autofocused field on open; errors appear from Save onwards
    validateOnBlur: false,
    onSubmit: async ({ name }, helpers) => {
      const result = await callAction(() =>
        editingRow ? updateBranch({ id: editingRow.id, name }) : addBranch({ name }),
      )
      if (handleResult(result, helpers)) {
        setModalOpen(false)
        router.refresh()
      } else if (!result.success && result.code === 'NOT_FOUND') {
        // Deleted meanwhile by someone else: close the modal and drop it from the list
        setModalOpen(false)
        router.refresh()
      }
    },
  })

  function openModal(row: Branch | null) {
    formik.resetForm({ values: { name: row?.name ?? '' } })
    setEditingRow(row)
    setModalOpen(true)
  }

  const handleDelete = useDeleteRecord<Branch>({
    label: 'Branch',
    rowLabel: (row) => row.name,
    deleteAction: deleteBranch,
    note: "A branch that is used by users, students or cash entries can't be deleted.",
  })

  return (
    <>
      <div className="eyebrow">Admin</div>
      <h1 className="mt-1 font-heading text-2xl font-bold tracking-tight">Branches</h1>

      <div className="mt-6 rounded-2xl bg-background p-5">
        <div className="mb-4 flex justify-end">
          <Button type="button" size="lg" onClick={() => openModal(null)}>
            <Plus />
            Add branch
          </Button>
        </div>
        <DataTable
          columns={columns}
          data={rows}
          enableSearch={false}
          onEdit={openModal}
          onDelete={handleDelete}
          getRowLabel={(row) => row.name}
          emptyMessage='No branch records yet. Click "Add branch" to create one.'
        />
      </div>

      <Modal
        open={modalOpen}
        title={editingRow ? 'Edit branch' : 'Add branch'}
        onClose={() => setModalOpen(false)}
        onSubmit={formik.handleSubmit}
        isSubmitting={formik.isSubmitting}
        submitLabel={editingRow ? 'Update' : 'Save'}
      >
        {/* Every branch belongs to the school's single company, so it is shown, not chosen */}
        <Select
          size="sm"
          label="Company name"
          value={companyName}
          disabled
          options={[{ label: companyName, value: companyName }]}
        />
        <Input
          {...fieldProps(formik, 'name')}
          size="sm"
          label="Branch name"
          placeholder="Enter branch name"
          required
          autoFocus
          slotProps={{ htmlInput: { maxLength: BRANCH_NAME_MAX_LENGTH } }}
        />
      </Modal>
    </>
  )
}

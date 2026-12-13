'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useFormik } from 'formik'
import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import DataTable, { type DataTableColumn } from '@/components/ui/datatable'
import { Input } from '@/components/ui/input'
import { Modal } from '@/components/ui/modal'
import { Select, type SelectOption } from '@/components/ui/select'
import { callAction } from '@/lib/actions/action-result'
import { useActionFeedback } from '@/lib/actions/use-action-feedback'
import { useDeleteRecord } from '@/lib/actions/use-delete-record'
import { fieldProps } from '@/lib/form-fields'
import { addTypeOfWork, deleteTypeOfWork, updateTypeOfWork } from '@/features/type-of-work/type-of-work.actions'
import { WORK_OF_OPTIONS, type WorkOf } from '@/features/type-of-work/type-of-work.constants'
import {
  createTypeOfWorkSchema,
  FEES_MAX,
  WORK_NAME_MAX_LENGTH,
} from '@/features/type-of-work/type-of-work.schema'
import type { TypeOfWork } from '@/features/type-of-work/type-of-work.types'

const workOfOptions: SelectOption[] = WORK_OF_OPTIONS.map((value) => ({ label: value, value }))

const emptyForm = {
  workName: '',
  // Formik stores number inputs as numbers once filled in
  fees: '' as number | '',
  workOf: 'Student' as WorkOf,
}

const rupees = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 })

const columns: DataTableColumn<TypeOfWork>[] = [
  { accessorKey: 'id', header: 'ID', size: 80 },
  { accessorKey: 'name', header: 'Work name' },
  {
    accessorKey: 'fees',
    header: 'Fees',
    size: 120,
    Cell: ({ cell }) => rupees.format(cell.getValue<number>()),
  },
  {
    accessorKey: 'workOf',
    header: 'Work of',
    size: 120,
    // Old rows with an empty/unknown StudentORVehicle code
    Cell: ({ cell }) => cell.getValue<WorkOf | null>() ?? '—',
  },
]

export function TypesOfWorkPage({ rows }: { rows: TypeOfWork[] }) {
  const router = useRouter()
  const { handleResult } = useActionFeedback()
  const [modalOpen, setModalOpen] = useState(false)
  // The row being edited, or null when adding. Kept while the modal fades out, so its title doesn't flip.
  const [editingRow, setEditingRow] = useState<TypeOfWork | null>(null)

  const formik = useFormik({
    initialValues: emptyForm,
    // Same rules the server applies
    validationSchema: createTypeOfWorkSchema,
    // The modal's focus handling blurs the autofocused field on open; errors appear from Save onwards
    validateOnBlur: false,
    onSubmit: async (values, helpers) => {
      // Sent as entered: the server schema converts fees, and an empty value fails there too
      const result = await callAction(() =>
        editingRow ? updateTypeOfWork({ ...values, id: editingRow.id }) : addTypeOfWork(values),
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

  function openModal(row: TypeOfWork | null) {
    formik.resetForm({
      values: row ? { workName: row.name, fees: row.fees, workOf: row.workOf ?? 'Student' } : emptyForm,
    })
    setEditingRow(row)
    setModalOpen(true)
  }

  const handleDelete = useDeleteRecord<TypeOfWork>({
    label: 'Type of work',
    rowLabel: (row) => row.name,
    deleteAction: deleteTypeOfWork,
    note: "A type of work used by student transactions can't be deleted. Changing fees affects only new entries.",
  })

  return (
    <>
      <div className="eyebrow">Admin</div>
      <h1 className="mt-1 font-heading text-2xl font-bold tracking-tight">Types Of Work</h1>

      <div className="mt-6 rounded-2xl bg-background p-5">
        <div className="mb-4 flex justify-end">
          <Button type="button" size="lg" onClick={() => openModal(null)}>
            <Plus />
            Add type of work
          </Button>
        </div>
        <DataTable
          columns={columns}
          data={rows}
          enableSearch={false}
          onEdit={openModal}
          onDelete={handleDelete}
          getRowLabel={(row) => row.name}
          emptyMessage='No types of work yet. Click "Add type of work" to create one.'
        />
      </div>

      <Modal
        open={modalOpen}
        title={editingRow ? 'Edit type of work' : 'Add type of work'}
        onClose={() => setModalOpen(false)}
        onSubmit={formik.handleSubmit}
        isSubmitting={formik.isSubmitting}
        submitLabel={editingRow ? 'Update' : 'Save'}
      >
        <Input
          {...fieldProps(formik, 'workName')}
          size="sm"
          label="Work name"
          placeholder="Enter work name"
          required
          autoFocus
          slotProps={{ htmlInput: { maxLength: WORK_NAME_MAX_LENGTH } }}
        />
        <Input
          {...fieldProps(formik, 'fees')}
          size="sm"
          type="number"
          label="Fees"
          placeholder="Enter fees"
          required
          slotProps={{ htmlInput: { min: 0, max: FEES_MAX, step: 0.01 } }}
        />
        <Select {...fieldProps(formik, 'workOf')} size="sm" label="Work of" required options={workOfOptions} />
      </Modal>
    </>
  )
}

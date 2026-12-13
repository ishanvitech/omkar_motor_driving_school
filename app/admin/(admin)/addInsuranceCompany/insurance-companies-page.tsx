'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useFormik } from 'formik'
import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import DataTable, { type DataTableColumn } from '@/components/ui/datatable'
import { Input } from '@/components/ui/input'
import { Modal } from '@/components/ui/modal'
import { callAction } from '@/lib/actions/action-result'
import { useActionFeedback } from '@/lib/actions/use-action-feedback'
import { useDeleteRecord } from '@/lib/actions/use-delete-record'
import { fieldProps } from '@/lib/form-fields'
import { addInsuranceCompany, deleteInsuranceCompany, updateInsuranceCompany } from '@/features/insurance-company/insurance-company.actions'
import { createInsuranceCompanySchema, INSURANCE_COMPANY_NAME_MAX_LENGTH } from '@/features/insurance-company/insurance-company.schema'
import type { InsuranceCompany } from '@/features/insurance-company/insurance-company.types'

const columns: DataTableColumn<InsuranceCompany>[] = [
  { accessorKey: 'id', header: 'ID', size: 90 },
  { accessorKey: 'name', header: 'Insurance company' },
]

export function InsuranceCompaniesPage({ rows }: { rows: InsuranceCompany[] }) {
  const router = useRouter()
  const { handleResult } = useActionFeedback()
  const [modalOpen, setModalOpen] = useState(false)
  // The row being edited, or null when adding. Kept while the modal fades out, so its title doesn't flip.
  const [editingRow, setEditingRow] = useState<InsuranceCompany | null>(null)

  const formik = useFormik({
    initialValues: { name: '' },
    // Same rules the server applies
    validationSchema: createInsuranceCompanySchema,
    // The modal's focus handling blurs the autofocused field on open; errors appear from Save onwards
    validateOnBlur: false,
    onSubmit: async ({ name }, helpers) => {
      const result = await callAction(() =>
        editingRow ? updateInsuranceCompany({ id: editingRow.id, name }) : addInsuranceCompany({ name }),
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

  function openModal(row: InsuranceCompany | null) {
    formik.resetForm({ values: { name: row?.name ?? '' } })
    setEditingRow(row)
    setModalOpen(true)
  }

  const handleDelete = useDeleteRecord<InsuranceCompany>({
    label: 'Insurance company',
    rowLabel: (row) => row.name,
    deleteAction: deleteInsuranceCompany,
    note: "Records that already use this company keep it as text; it is only removed from the list of choices.",
  })

  return (
    <>
      <div className="eyebrow">Admin</div>
      <h1 className="mt-1 font-heading text-2xl font-bold tracking-tight">Insurance Companies</h1>

      <div className="mt-6 rounded-2xl bg-background p-5">
        <div className="mb-4 flex justify-end">
          <Button type="button" size="lg" onClick={() => openModal(null)}>
            <Plus />
            Add insurance company
          </Button>
        </div>
        <DataTable
          columns={columns}
          data={rows}
          enableSearch={false}
          onEdit={openModal}
          onDelete={handleDelete}
          getRowLabel={(row) => row.name}
          emptyMessage='No insurance company records yet. Click "Add insurance company" to create one.'
        />
      </div>

      <Modal
        open={modalOpen}
        title={editingRow ? 'Edit insurance company' : 'Add insurance company'}
        onClose={() => setModalOpen(false)}
        onSubmit={formik.handleSubmit}
        isSubmitting={formik.isSubmitting}
        submitLabel={editingRow ? 'Update' : 'Save'}
      >
        <Input
          {...fieldProps(formik, 'name')}
          size="sm"
          label="Insurance company"
          placeholder="Enter insurance company"
          required
          autoFocus
          slotProps={{ htmlInput: { maxLength: INSURANCE_COMPANY_NAME_MAX_LENGTH } }}
        />
      </Modal>
    </>
  )
}

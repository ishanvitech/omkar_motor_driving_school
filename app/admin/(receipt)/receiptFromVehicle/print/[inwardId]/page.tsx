import { connection } from 'next/server'
import { vehicleReceiptPrintPath } from '@/features/vehicle-receipt/vehicle-receipt.constants'
import { loadVehicleReceipt } from '@/features/vehicle-receipt/vehicle-receipt.print'
// The vehicle forms' sheet and toolbar draw any filled-in form
import { FormSheet } from '../../../../(master)/vehicleMaster/forms/[formId]/[vehicleNo]/form-sheet'
import { FormToolbar } from '../../../../(master)/vehicleMaster/forms/[formId]/[vehicleNo]/form-toolbar'

// Opened in a new window by "Receipt Print" on Receipt From Vehicle. Shown without the admin
// sidebar/header (see app/admin/layout.tsx). A database failure shows error.tsx.

export default async function VehicleReceiptPrintPage({ params }: { params: Promise<{ inwardId: string }> }) {
  await connection()
  const { inwardId } = await params
  const result = await loadVehicleReceipt(inwardId)

  if (result.status !== 'ok') {
    return (
      <div role="alert" className="mx-auto mt-16 max-w-md rounded-2xl bg-background p-8 text-center">
        <h1 className="font-heading text-xl font-bold">Entry not found</h1>
        <p className="mt-2 text-sm text-muted-foreground">No vehicle entry has inward ID {inwardId}.</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-muted print:bg-white">
      {/* A4 paper with the margins the sheet expects */}
      <style>{'@page { size: A4; margin: 12mm 15mm; }'}</style>
      <title>{result.form.fileName}</title>
      <FormToolbar title={result.form.fileName} downloadPath={`${vehicleReceiptPrintPath(inwardId)}/download`} />
      <div className="py-6 print:py-0">
        <FormSheet form={result.form} />
      </div>
    </div>
  )
}

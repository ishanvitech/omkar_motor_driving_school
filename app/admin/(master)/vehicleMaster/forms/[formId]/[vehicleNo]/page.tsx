import '@fontsource/noto-sans-devanagari/400.css'
import '@fontsource/noto-sans-devanagari/700.css'
import { connection } from 'next/server'
import { loadVehicleForm } from '@/features/vehicle-forms/vehicle-forms.service'
import { vehicleFormPath } from '@/features/vehicle-forms/vehicle-forms.constants'
import { FormSheet } from './form-sheet'
import { FormToolbar } from './form-toolbar'

// Opened in a new window from the Vehicle Master "Forms" panel. Shown without the admin
// sidebar/header (see app/admin/layout.tsx). A database failure shows error.tsx.

export default async function VehicleFormPage({ params }: { params: Promise<{ formId: string; vehicleNo: string }> }) {
  await connection()
  const { formId, vehicleNo: rawVehicleNo } = await params
  const vehicleNo = decodeURIComponent(rawVehicleNo)
  const result = await loadVehicleForm(formId, vehicleNo)

  if (result.status !== 'ok') {
    return (
      <div role="alert" className="mx-auto mt-16 max-w-md rounded-2xl bg-background p-8 text-center">
        <h1 className="font-heading text-xl font-bold">
          {result.status === 'unknown-form' ? 'Form not available' : 'Vehicle not found'}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {result.status === 'unknown-form'
            ? 'This form has not been set up yet.'
            : `No saved vehicle has the number ${vehicleNo}.`}
        </p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-muted print:bg-white">
      {/* A4 paper with the margins the sheet expects */}
      <style>{'@page { size: A4; margin: 12mm 15mm; }'}</style>
      <title>{result.form.fileName}</title>
      <FormToolbar title={result.form.fileName} downloadPath={`${vehicleFormPath(formId, vehicleNo)}/download`} />
      <div className="py-6 print:py-0">
        <FormSheet form={result.form} />
      </div>
    </div>
  )
}

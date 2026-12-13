import '@fontsource/noto-sans-devanagari/400.css'
import '@fontsource/noto-sans-devanagari/700.css'
import { connection } from 'next/server'
import { loadStudentForm } from '@/features/student-forms/student-forms.service'
import { studentFormPath } from '@/features/student-forms/student-forms.constants'
// The vehicle forms' sheet and toolbar draw any filled-in form
import { FormSheet } from '../../../../vehicleMaster/forms/[formId]/[vehicleNo]/form-sheet'
import { FormToolbar } from '../../../../vehicleMaster/forms/[formId]/[vehicleNo]/form-toolbar'

// Opened in a new window from the Student Registration "Forms" panel. Shown without the admin
// sidebar/header (see app/admin/layout.tsx). A database failure shows error.tsx.

export default async function StudentFormPage({ params }: { params: Promise<{ formId: string; inwardId: string }> }) {
  await connection()
  const { formId, inwardId } = await params
  const result = await loadStudentForm(formId, inwardId)

  if (result.status !== 'ok') {
    return (
      <div role="alert" className="mx-auto mt-16 max-w-md rounded-2xl bg-background p-8 text-center">
        <h1 className="font-heading text-xl font-bold">
          {result.status === 'unknown-form' ? 'Form not available' : 'Student not found'}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {result.status === 'unknown-form'
            ? 'This form has not been set up yet.'
            : `No student is registered with inward ID ${inwardId}.`}
        </p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-muted print:bg-white">
      {/* A4 paper with the margins the sheet expects */}
      <style>{'@page { size: A4; margin: 12mm 15mm; }'}</style>
      <title>{result.form.fileName}</title>
      <FormToolbar title={result.form.fileName} downloadPath={`${studentFormPath(formId, inwardId)}/download`} />
      <div className="py-6 print:py-0">
        <FormSheet form={result.form} />
      </div>
    </div>
  )
}

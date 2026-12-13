import 'server-only'
import type { VehicleFormFormat } from '../vehicle-forms.constants'
import type { ResolvedForm } from '../vehicle-forms.types'
import { renderFormDocx } from './form-docx'
import { renderFormPdf } from './form-pdf'
import { renderFormXlsx } from './form-xlsx'

// The download answer shared by the Route Handlers that offer a form or report as PDF, Word or Excel

const OUTPUTS: Record<VehicleFormFormat, { type: string; render: (form: ResolvedForm) => Promise<Buffer> }> = {
  pdf: { type: 'application/pdf', render: renderFormPdf },
  docx: { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', render: renderFormDocx },
  xlsx: { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', render: renderFormXlsx },
}

/** A short plain-text answer, for errors */
export const textResponse = (body: string, status: number) =>
  new Response(body, { status, headers: { 'Content-Type': 'text/plain; charset=utf-8' } })

/** The form as a file the browser saves, named "<fileName>.<format>" */
export async function formFileResponse(form: ResolvedForm, format: VehicleFormFormat) {
  const output = OUTPUTS[format]
  const file = await output.render(form)
  const fileName = `${form.fileName}.${format}`
  return new Response(new Uint8Array(file), {
    headers: {
      'Content-Type': output.type,
      'Content-Disposition': `attachment; filename*=UTF-8''${encodeURIComponent(fileName)}`,
      'Cache-Control': 'no-store',
    },
  })
}

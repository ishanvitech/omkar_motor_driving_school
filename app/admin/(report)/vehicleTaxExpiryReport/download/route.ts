import type { NextRequest } from 'next/server'
import { getAdminSession } from '@/lib/auth/session'
import { VEHICLE_FORM_FORMATS, type VehicleFormFormat } from '@/features/vehicle-forms/vehicle-forms.constants'
import { formFileResponse, textResponse } from '@/features/vehicle-forms/export/form-file-response'
import { taxExpiryReportSchema } from '@/features/vehicle-tax-report/vehicle-tax-report.schema'
import { buildTaxExpiryReport } from '@/features/vehicle-tax-report/vehicle-tax-report.service'

// GET /admin/vehicleTaxExpiryReport/download?format=pdf|docx|xlsx&fromDate=YYYY-MM-DD&toDate=YYYY-MM-DD

export async function GET(request: NextRequest) {
  // proxy.ts already redirects a logged-out visitor, but a Route Handler checks for itself
  if (!(await getAdminSession())) return textResponse('Your session has expired. Please log in again.', 401)

  const params = request.nextUrl.searchParams
  const format = params.get('format') as VehicleFormFormat
  if (!VEHICLE_FORM_FORMATS.includes(format)) return textResponse('Unknown file format.', 400)

  let range: { fromDate: string; toDate: string }
  try {
    range = await taxExpiryReportSchema.validate({ fromDate: params.get('fromDate'), toDate: params.get('toDate') })
  } catch {
    return textResponse('Choose a valid from date and to date.', 400)
  }

  try {
    return await formFileResponse(await buildTaxExpiryReport(range.fromDate, range.toDate), format)
  } catch (error) {
    console.error(`[vehicleTaxReport.download:${format}]`, error)
    return textResponse('The report could not be created. Please try again.', 500)
  }
}

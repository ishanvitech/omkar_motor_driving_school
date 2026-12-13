import 'server-only'
import type { NextRequest } from 'next/server'
import type * as yup from 'yup'
import { AppError } from '@/lib/actions/app-error'
import { getAdminSession } from '@/lib/auth/session'
import { formFileResponse, textResponse } from '@/features/vehicle-forms/export/form-file-response'
import { VEHICLE_FORM_FORMATS, type VehicleFormFormat } from '@/features/vehicle-forms/vehicle-forms.constants'
import type { ResolvedForm } from '@/features/vehicle-forms/vehicle-forms.types'

// GET <report>/download?format=pdf|docx|xlsx&fromDate=YYYY-MM-DD&toDate=YYYY-MM-DD[&branchId=1]
// The body of every report's download Route Handler.

/** Reads the query string with the report's schema, builds the report and answers with the file */
export async function reportDownloadResponse<Range extends object>(
  request: NextRequest,
  schema: yup.ObjectSchema<Range>,
  build: (range: Range, userId: number) => Promise<ResolvedForm>,
  logName: string,
) {
  // proxy.ts already redirects a logged-out visitor, but a Route Handler checks for itself
  const session = await getAdminSession()
  if (!session) return textResponse('Your session has expired. Please log in again.', 401)

  const params = request.nextUrl.searchParams
  const format = params.get('format') as VehicleFormFormat
  if (!VEHICLE_FORM_FORMATS.includes(format)) return textResponse('Unknown file format.', 400)

  let range: Range
  try {
    range = (await schema.validate(Object.fromEntries(params), { stripUnknown: true })) as Range
  } catch {
    return textResponse('Choose a valid from date and to date.', 400)
  }

  try {
    return await formFileResponse(await build(range, session.userId), format)
  } catch (error) {
    // An expected problem, e.g. the branch was deleted: its message says what to do
    if (error instanceof AppError) return textResponse(error.message, error.code === 'NOT_FOUND' ? 404 : 400)
    console.error(`[${logName}.download:${format}]`, error)
    return textResponse('The report could not be created. Please try again.', 500)
  }
}

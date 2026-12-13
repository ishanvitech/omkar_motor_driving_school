import type { NextRequest } from 'next/server'
import { getAdminSession } from '@/lib/auth/session'
import { VEHICLE_FORM_FORMATS, type VehicleFormFormat } from '@/features/vehicle-forms/vehicle-forms.constants'
import { loadVehicleForm } from '@/features/vehicle-forms/vehicle-forms.service'
import { formFileResponse, textResponse } from '@/features/vehicle-forms/export/form-file-response'

// GET .../forms/form-20/MH14KA-4884/download?format=pdf|docx|xlsx → the filled form as a file

export async function GET(request: NextRequest, { params }: { params: Promise<{ formId: string; vehicleNo: string }> }) {
  // proxy.ts already redirects a logged-out visitor, but a Route Handler checks for itself
  if (!(await getAdminSession())) return textResponse('Your session has expired. Please log in again.', 401)

  const format = request.nextUrl.searchParams.get('format') as VehicleFormFormat
  if (!VEHICLE_FORM_FORMATS.includes(format)) return textResponse('Unknown file format.', 400)

  const { formId, vehicleNo } = await params
  try {
    const result = await loadVehicleForm(formId, decodeURIComponent(vehicleNo))
    if (result.status === 'unknown-form') return textResponse('This form is not available yet.', 404)
    if (result.status === 'unknown-vehicle') return textResponse('Vehicle not found.', 404)
    return await formFileResponse(result.form, format)
  } catch (error) {
    console.error(`[vehicleForm.download:${formId}:${format}]`, error)
    return textResponse('The form could not be created. Please try again.', 500)
  }
}

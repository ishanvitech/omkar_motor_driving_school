import type { NextRequest } from 'next/server'
import { reportDownloadResponse } from '@/features/report/report.download'
import { reportRangeSchema } from '@/features/report/report.schema'
import { buildVehicleDailyWorkReport } from '@/features/vehicle-daily-work-report/vehicle-daily-work-report.service'

// GET /admin/vehicleDailyWorkReport/download?format=pdf|docx|xlsx&fromDate=YYYY-MM-DD&toDate=YYYY-MM-DD

export async function GET(request: NextRequest) {
  return reportDownloadResponse(request, reportRangeSchema, (range) => buildVehicleDailyWorkReport(range, null), 'vehicleDailyWorkReport')
}

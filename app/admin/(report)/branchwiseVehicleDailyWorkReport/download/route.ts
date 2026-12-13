import type { NextRequest } from 'next/server'
import { reportDownloadResponse } from '@/features/report/report.download'
import { branchReportRangeSchema } from '@/features/report/report.schema'
import { branchSubtitle } from '@/features/report/report.service'
import { buildVehicleDailyWorkReport } from '@/features/vehicle-daily-work-report/vehicle-daily-work-report.service'

// GET /admin/branchwiseVehicleDailyWorkReport/download?format=pdf|docx|xlsx&fromDate=YYYY-MM-DD&toDate=YYYY-MM-DD&branchId=1

export async function GET(request: NextRequest) {
  return reportDownloadResponse(request, branchReportRangeSchema, async (range) => buildVehicleDailyWorkReport(range, range.branchId, await branchSubtitle(range.branchId)), 'branchwiseVehicleDailyWorkReport')
}

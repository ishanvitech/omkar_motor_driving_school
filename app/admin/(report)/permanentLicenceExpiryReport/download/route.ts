import type { NextRequest } from 'next/server'
import { reportDownloadResponse } from '@/features/report/report.download'
import { reportRangeSchema } from '@/features/report/report.schema'
import { buildPermanentLicenceReport } from '@/features/permanent-licence-report/permanent-licence-report.service'

// GET /admin/permanentLicenceExpiryReport/download?format=pdf|docx|xlsx&fromDate=YYYY-MM-DD&toDate=YYYY-MM-DD

export async function GET(request: NextRequest) {
  return reportDownloadResponse(request, reportRangeSchema, (range) => buildPermanentLicenceReport(range), 'permanentLicenceReport')
}

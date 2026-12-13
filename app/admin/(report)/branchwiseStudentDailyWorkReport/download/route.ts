import type { NextRequest } from 'next/server'
import { reportDownloadResponse } from '@/features/report/report.download'
import { branchReportRangeSchema } from '@/features/report/report.schema'
import { branchSubtitle } from '@/features/report/report.service'
import { buildStudentDailyWorkReport } from '@/features/student-daily-work-report/student-daily-work-report.service'

// GET /admin/branchwiseStudentDailyWorkReport/download?format=pdf|docx|xlsx&fromDate=YYYY-MM-DD&toDate=YYYY-MM-DD&branchId=1

export async function GET(request: NextRequest) {
  return reportDownloadResponse(request, branchReportRangeSchema, async (range) => buildStudentDailyWorkReport(range, range.branchId, await branchSubtitle(range.branchId)), 'branchwiseStudentDailyWorkReport')
}

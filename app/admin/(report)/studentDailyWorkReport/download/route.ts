import type { NextRequest } from 'next/server'
import { reportDownloadResponse } from '@/features/report/report.download'
import { reportRangeSchema } from '@/features/report/report.schema'
import { buildStudentDailyWorkReport } from '@/features/student-daily-work-report/student-daily-work-report.service'

// GET /admin/studentDailyWorkReport/download?format=pdf|docx|xlsx&fromDate=YYYY-MM-DD&toDate=YYYY-MM-DD

export async function GET(request: NextRequest) {
  return reportDownloadResponse(request, reportRangeSchema, (range) => buildStudentDailyWorkReport(range, null), 'studentDailyWorkReport')
}

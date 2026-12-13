import type { NextRequest } from 'next/server'
import { reportDownloadResponse } from '@/features/report/report.download'
import { reportRangeSchema } from '@/features/report/report.schema'
import { buildIncomeReport } from '@/features/income-report/income-report.service'

// GET /admin/incomeReport/download?format=pdf|docx|xlsx&fromDate=YYYY-MM-DD&toDate=YYYY-MM-DD

export async function GET(request: NextRequest) {
  return reportDownloadResponse(request, reportRangeSchema, (range) => buildIncomeReport(range), 'incomeReport')
}

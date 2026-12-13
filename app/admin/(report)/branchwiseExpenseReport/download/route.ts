import type { NextRequest } from 'next/server'
import { reportDownloadResponse } from '@/features/report/report.download'
import { branchReportRangeSchema } from '@/features/report/report.schema'
import { branchSubtitle } from '@/features/report/report.service'
import { buildExpenseReport } from '@/features/expense-report/expense-report.service'

// GET /admin/branchwiseExpenseReport/download?format=pdf|docx|xlsx&fromDate=YYYY-MM-DD&toDate=YYYY-MM-DD&branchId=1

export async function GET(request: NextRequest) {
  return reportDownloadResponse(request, branchReportRangeSchema, async (range) => buildExpenseReport(range, range.branchId, await branchSubtitle(range.branchId)), 'branchwiseExpenseReport')
}

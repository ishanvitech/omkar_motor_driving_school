import type { NextRequest } from 'next/server'
import { reportDownloadResponse } from '@/features/report/report.download'
import { reportRangeSchema } from '@/features/report/report.schema'
import { userBranchId } from '@/features/report/report.service'
import { buildExpenseReport } from '@/features/expense-report/expense-report.service'

// GET /admin/expenseReport/download?format=pdf|docx|xlsx&fromDate=YYYY-MM-DD&toDate=YYYY-MM-DD

export async function GET(request: NextRequest) {
  return reportDownloadResponse(request, reportRangeSchema, async (range, userId) => buildExpenseReport(range, await userBranchId(userId)), 'expenseReport')
}

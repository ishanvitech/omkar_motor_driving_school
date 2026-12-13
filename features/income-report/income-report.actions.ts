'use server'

import { actionSuccess, type ActionResult } from '@/lib/actions/action-result'
import { runAction } from '@/lib/actions/run-action'
import { reportRangeSchema } from '@/features/report/report.schema'
import type { ReportResult } from '@/features/report/report.types'
import { getIncomeReport } from './income-report.service'
import type { IncomeReportRow } from './income-report.types'

// Server Action for the Income report page

export async function loadIncomeReport(input: unknown): Promise<ActionResult<ReportResult<IncomeReportRow>>> {
  return runAction(input, { name: 'incomeReport.load', schema: reportRangeSchema }, async (range) => {
    const result = await getIncomeReport(range)
    return actionSuccess(`${result.rows.length} payment${result.rows.length === 1 ? '' : 's'} found.`, result)
  })
}

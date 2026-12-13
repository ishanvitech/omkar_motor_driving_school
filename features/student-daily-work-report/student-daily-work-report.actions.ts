'use server'

import { actionSuccess, type ActionResult } from '@/lib/actions/action-result'
import { runAction } from '@/lib/actions/run-action'
import { branchReportRangeSchema, reportRangeSchema } from '@/features/report/report.schema'
import { listStudentDailyWork } from './student-daily-work-report.service'
import type { StudentDailyWorkRow } from './student-daily-work-report.types'

// Server Actions for the Student Daily Work and Branchwise Student Daily Work report pages

const found = (rows: StudentDailyWorkRow[]) => `${rows.length} student${rows.length === 1 ? '' : 's'} found.`

export async function loadStudentDailyWorkReport(input: unknown): Promise<ActionResult<StudentDailyWorkRow[]>> {
  return runAction(input, { name: 'studentDailyWorkReport.load', schema: reportRangeSchema }, async (range) => {
    const rows = await listStudentDailyWork(range, null)
    return actionSuccess(found(rows), rows)
  })
}

export async function loadBranchwiseStudentDailyWorkReport(input: unknown): Promise<ActionResult<StudentDailyWorkRow[]>> {
  return runAction(input, { name: 'studentDailyWorkReport.loadBranchwise', schema: branchReportRangeSchema }, async (range) => {
    const rows = await listStudentDailyWork(range, range.branchId)
    return actionSuccess(found(rows), rows)
  })
}

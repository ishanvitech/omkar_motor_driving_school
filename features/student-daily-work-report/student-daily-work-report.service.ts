import 'server-only'
import { buildReportDocument } from '@/features/report/report.document'
import type { ReportRange } from '@/features/report/report.schema'
import { STUDENT_DAILY_WORK_COLUMNS } from './student-daily-work-report.constants'
import { findStudentDailyWork } from './student-daily-work-report.repository'
import type { StudentDailyWorkRow } from './student-daily-work-report.types'

/** Older records store '.' for a missing name part */
const namePart = (part: string) => (/^[.\s]*$/.test(part) ? '' : part.toUpperCase())

/** `branchId` null: every branch, as the old Student Daily Work report showed */
export async function listStudentDailyWork({ fromDate, toDate }: ReportRange, branchId: number | null): Promise<StudentDailyWorkRow[]> {
  return (await findStudentDailyWork(fromDate, toDate, branchId)).map((row) => ({
    inwardId: String(row.inwardId),
    firstName: namePart(row.firstName),
    middleName: namePart(row.middleName),
    lastName: namePart(row.lastName),
    phoneNo: row.phoneNo && Number(row.phoneNo) > 0 ? row.phoneNo : '',
    typeOfWork: row.typeOfWork,
  }))
}

export async function buildStudentDailyWorkReport(range: ReportRange, branchId: number | null, subtitle?: string) {
  return buildReportDocument({
    name: subtitle ? 'Branchwise Student Daily Work Report' : 'Student Daily Work Report',
    ...range,
    subtitle,
    columns: STUDENT_DAILY_WORK_COLUMNS,
    rows: await listStudentDailyWork(range, branchId),
    emptyMessage: 'No student was enrolled in this period.',
  })
}

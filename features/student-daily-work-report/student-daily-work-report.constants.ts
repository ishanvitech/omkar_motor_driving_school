import type { ReportColumn } from '@/features/report/report.types'
import type { StudentDailyWorkRow } from './student-daily-work-report.types'

/** The columns of the old StudentDailyWork.rdlc, in order */
export const STUDENT_DAILY_WORK_COLUMNS: ReportColumn<StudentDailyWorkRow>[] = [
  { key: 'inwardId', header: 'Inward Id', width: 11 },
  { key: 'firstName', header: 'First Name', width: 15 },
  { key: 'middleName', header: 'Middle Name', width: 15 },
  { key: 'lastName', header: 'Last Name', width: 15 },
  { key: 'phoneNo', header: 'Phone No', width: 14 },
  { key: 'typeOfWork', header: 'Type Of Work', width: 30 },
]

/** /admin/studentDailyWorkReport/download?format=pdf&fromDate=…&toDate=… */
export const studentDailyWorkDownloadPath = (format: string, fromDate: string, toDate: string) =>
  `/admin/studentDailyWorkReport/download?${new URLSearchParams({ format, fromDate, toDate })}`

/** /admin/branchwiseStudentDailyWorkReport/download?format=pdf&fromDate=…&toDate=…&branchId=1 */
export const branchwiseStudentDailyWorkDownloadPath = (format: string, fromDate: string, toDate: string, branchId: number) =>
  `/admin/branchwiseStudentDailyWorkReport/download?${new URLSearchParams({ format, fromDate, toDate, branchId: String(branchId) })}`

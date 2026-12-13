import type { ReportColumn } from '@/features/report/report.types'
import type { IncomeReportRow } from './income-report.types'

/** The columns of the old IncomeReport.rdlc, in order */
export const INCOME_REPORT_COLUMNS: ReportColumn<IncomeReportRow>[] = [
  { key: 'fullName', header: 'Full Name', width: 26 },
  { key: 'typeOfWork', header: 'Type Of Work', width: 30 },
  { key: 'vehicleNo', header: 'Vehicle No', width: 14 },
  { key: 'paidAmount', header: 'Paid Amount', width: 15 },
  { key: 'receivedOn', header: 'Received On', width: 15 },
]

/** /admin/incomeReport/download?format=pdf&fromDate=…&toDate=… */
export const incomeReportDownloadPath = (format: string, fromDate: string, toDate: string) =>
  `/admin/incomeReport/download?${new URLSearchParams({ format, fromDate, toDate })}`

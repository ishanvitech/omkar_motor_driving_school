import 'server-only'
import { money } from '@/features/inward-payment/inward-payment.service'
import { buildReportDocument, reportAmount, reportName } from '@/features/report/report.document'
import type { ReportRange } from '@/features/report/report.schema'
import type { ReportResult } from '@/features/report/report.types'
import { INCOME_REPORT_COLUMNS } from './income-report.constants'
import { findIncome } from './income-report.repository'
import type { IncomeReportRow } from './income-report.types'

// Income report: the money received in a date range, with its total

export async function getIncomeReport({ fromDate, toDate }: ReportRange): Promise<ReportResult<IncomeReportRow>> {
  const stored = await findIncome(fromDate, toDate)
  const rows = stored.map((row) => ({
    fullName: reportName(row.fullName),
    typeOfWork: row.typeOfWork ?? '',
    vehicleNo: row.vehicleNo ?? '',
    paidAmount: reportAmount(money(row.paidAmount)),
    receivedOn: row.receivedOn ?? '',
  }))
  return { rows, total: money(stored.reduce((sum, row) => sum + money(row.paidAmount), 0)) }
}

export async function buildIncomeReport(range: ReportRange) {
  const { rows, total = 0 } = await getIncomeReport(range)
  return buildReportDocument({
    name: 'Income Report',
    ...range,
    columns: INCOME_REPORT_COLUMNS,
    rows,
    total: { label: 'Total Amount', amount: total },
    emptyMessage: 'No money was received in this period.',
  })
}

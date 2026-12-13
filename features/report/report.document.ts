import 'server-only'
import dayjs from 'dayjs'
import { COMPANY_REPORT_ADDRESS } from '@/features/company/company.constants'
import { getCompanyName } from '@/features/company/company.service'
import type { ResolvedBlock, ResolvedForm, ResolvedPart, Size } from '@/features/vehicle-forms/vehicle-forms.types'
import type { ReportColumn } from './report.types'

// A date-range report as a document for the PDF / Word / Excel downloads: the school's letterhead,
// the report's name and range, then the table and its total (as the old .rdlc reports printed them).

const display = (isoDate: string) => dayjs(isoDate).format('DD/MM/YYYY')
const plain = (text: string): ResolvedPart => ({ text, field: false })
const line = (text: string, size: Size, bold = false, align: 'center' | 'right' = 'center'): ResolvedBlock => ({
  kind: 'text',
  parts: [plain(text)],
  align,
  bold,
  size,
  indent: 0,
  underline: false,
})

/** Amounts as the reports print them: 1234.5 → "1,234.50" */
export const reportAmount = (value: number) =>
  value.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

export async function buildReportDocument<Row extends object>(report: {
  name: string
  fromDate: string
  toDate: string
  /** e.g. the branch of a branch-wise report */
  subtitle?: string
  columns: ReportColumn<Row>[]
  rows: Row[]
  /** Printed under the table, e.g. { label: 'Total Expense', amount: 1234 } */
  total?: { label: string; amount: number }
  emptyMessage: string
  landscape?: boolean
}): Promise<ResolvedForm> {
  const companyName = await getCompanyName()
  const range = `${display(report.fromDate)} to ${display(report.toDate)}`
  return {
    name: report.name,
    fileName: `${report.name} ${range}${report.subtitle ? ` ${report.subtitle}` : ''}`.replace(/[\\/:*?"<>|]/g, '-'),
    landscape: report.landscape ?? false,
    blocks: [
      line(companyName.toUpperCase(), 'lg', true),
      line(COMPANY_REPORT_ADDRESS, 'sm', true),
      line(`${report.name}: ${range}`, 'md'),
      ...(report.subtitle ? [line(report.subtitle, 'md')] : []),
      {
        kind: 'table',
        widths: report.columns.map((column) => column.width),
        header: report.columns.map((column) => column.header),
        shadedHeader: true,
        size: 'md',
        border: false,
        rows: report.rows.map((row) => report.columns.map((column) => plain(String(row[column.key] ?? '')))),
      },
      ...(report.rows.length ? [] : [line(report.emptyMessage, 'md')]),
      ...(report.total && report.rows.length
        ? [line(`${report.total.label}: ${reportAmount(report.total.amount)}`, 'md', true, 'right')]
        : []),
    ],
  }
}

/** A person's name as the reports print it: upper case, without the lone "." old rows store for a missing part */
export const reportName = (name: string | null) =>
  (name ?? '').split(/\s+/).filter((word) => word && !/^\.+$/.test(word)).join(' ').toUpperCase()

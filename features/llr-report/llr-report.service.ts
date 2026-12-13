import 'server-only'
import dayjs from 'dayjs'
import { COMPANY_REPORT_ADDRESS } from '@/features/company/company.constants'
import { getCompanyName } from '@/features/company/company.service'
import type { ResolvedBlock, ResolvedForm, ResolvedPart, Size } from '@/features/vehicle-forms/vehicle-forms.types'
import { LLR_EXPIRY_COLUMNS } from './llr-report.constants'
import { findLlrExpiring, type StoredLlrExpiryRow } from './llr-report.repository'
import type { LlrExpiryRow } from './llr-report.types'

/** Drops the lone "." old rows use for a missing middle name and extra spaces, in upper case */
const cleanName = (name: string) =>
  name.split(/\s+/).filter((word) => word && !/^\.+$/.test(word)).join(' ').toUpperCase()

function toRow(row: StoredLlrExpiryRow): LlrExpiryRow {
  return {
    fullName: cleanName(row.fullName ?? ''),
    birthDate: row.birthDate ?? '',
    licenceNo: row.licenceNo ?? '',
    vehicleClass: row.vehicleClass ?? '',
    expiryDate: row.expiryDate ?? '',
  }
}

/** Learning licences expiring between the two 'YYYY-MM-DD' dates */
export async function listLlrExpiry(fromDate: string, toDate: string) {
  return (await findLlrExpiring(fromDate, toDate)).map(toRow)
}

const display = (isoDate: string) => dayjs(isoDate).format('DD/MM/YYYY')
const plain = (text: string): ResolvedPart => ({ text, field: false })
/** A centred line of text */
const line = (text: string, size: Size, bold = false): ResolvedBlock => ({
  kind: 'text',
  parts: [plain(text)],
  align: 'center',
  bold,
  size,
  indent: 0,
  underline: false,
})

/** The report as a document for a download (A4 portrait): letterhead, then the table */
export async function buildLlrExpiryReport(fromDate: string, toDate: string): Promise<ResolvedForm> {
  const [rows, companyName] = await Promise.all([listLlrExpiry(fromDate, toDate), getCompanyName()])
  const name = 'LLR Expiry Report'
  const range = `${display(fromDate)} to ${display(toDate)}`
  return {
    name,
    fileName: `${name} ${range}`.replace(/[\\/:*?"<>|]/g, '-'),
    landscape: false,
    blocks: [
      line(companyName.toUpperCase(), 'lg', true),
      line(COMPANY_REPORT_ADDRESS, 'sm', true),
      line(`${name}: ${range}`, 'md'),
      {
        kind: 'table',
        widths: LLR_EXPIRY_COLUMNS.map((column) => column.width),
        header: LLR_EXPIRY_COLUMNS.map((column) => column.header),
        shadedHeader: true,
        size: 'md',
        border: false,
        rows: rows.map((row) => LLR_EXPIRY_COLUMNS.map((column) => plain(row[column.key]))),
      },
      ...(rows.length ? [] : [line('No learning licence expires in this period.', 'md')]),
    ],
  }
}

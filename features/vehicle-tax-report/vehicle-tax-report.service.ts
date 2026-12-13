import 'server-only'
import dayjs from 'dayjs'
import { COMPANY_REPORT_ADDRESS } from '@/features/company/company.constants'
import { getCompanyName } from '@/features/company/company.service'
import type { ResolvedBlock, ResolvedForm, ResolvedPart, Size } from '@/features/vehicle-forms/vehicle-forms.types'
import { TAX_EXPIRY_COLUMNS } from './vehicle-tax-report.constants'
import { findTaxExpiring, type StoredTaxExpiryRow } from './vehicle-tax-report.repository'
import type { TaxExpiryRow } from './vehicle-tax-report.types'

// Old rows store a missing phone as 0 or -1
const phone = (value: number | string | null) => (value !== null && Number(value) > 0 ? String(value) : '')
/** Drops the lone "." old rows use for a missing middle name: "FANINDRA NATH . SAHAY" → "FANINDRA NATH SAHAY" */
const cleanName = (name: string) => name.split(/\s+/).filter((word) => word && !/^\.+$/.test(word)).join(' ')

function toRow(row: StoredTaxExpiryRow): TaxExpiryRow {
  return {
    vehicleNo: row.vehicleNo,
    ownerName: cleanName(row.ownerName ?? ''),
    phoneNo: phone(row.phoneNo),
    taxFrom: row.taxFrom ?? '',
    taxTo: row.taxTo ?? '',
  }
}

/** Vehicles whose tax ends between the two 'YYYY-MM-DD' dates, by vehicle no. */
export async function listTaxExpiry(fromDate: string, toDate: string) {
  return (await findTaxExpiring(fromDate, toDate)).map(toRow)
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
export async function buildTaxExpiryReport(fromDate: string, toDate: string): Promise<ResolvedForm> {
  const [rows, companyName] = await Promise.all([listTaxExpiry(fromDate, toDate), getCompanyName()])
  const name = 'Vehicle Tax Expiry Report'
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
        widths: TAX_EXPIRY_COLUMNS.map((column) => column.width),
        header: TAX_EXPIRY_COLUMNS.map((column) => column.header),
        shadedHeader: true,
        size: 'md',
        border: false,
        rows: rows.map((row) => TAX_EXPIRY_COLUMNS.map((column) => plain(row[column.key]))),
      },
      ...(rows.length ? [] : [line('No vehicle tax expires in this period.', 'md')]),
    ],
  }
}

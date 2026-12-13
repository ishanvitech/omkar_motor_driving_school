import 'server-only'
import dayjs from 'dayjs'
import { COMPANY_REPORT_ADDRESS } from '@/features/company/company.constants'
import { getCompanyName } from '@/features/company/company.service'
import type { ResolvedBlock, ResolvedForm, ResolvedPart, Size } from '@/features/vehicle-forms/vehicle-forms.types'
import { INSURANCE_EXPIRY_COLUMNS } from './vehicle-insurance-report.constants'
import { findInsuranceExpiring, type StoredInsuranceExpiryRow } from './vehicle-insurance-report.repository'
import type { InsuranceExpiryRow } from './vehicle-insurance-report.types'

// Old rows store a missing phone as 0 or -1
const phone = (value: number | string | null) => (value !== null && Number(value) > 0 ? String(value) : '')
/** Drops the lone "." old rows use for a missing middle name: "FANINDRA NATH . SAHAY" → "FANINDRA NATH SAHAY" */
const cleanName = (name: string) => name.split(/\s+/).filter((word) => word && !/^\.+$/.test(word)).join(' ')

function toRow(row: StoredInsuranceExpiryRow): InsuranceExpiryRow {
  return {
    vehicleNo: row.vehicleNo,
    ownerName: cleanName(row.ownerName ?? ''),
    phoneNo: phone(row.phoneNo),
    ownerPhone: phone(row.ownerPhone),
    insuranceFrom: row.insuranceFrom ?? '',
    insuranceTo: row.insuranceTo ?? '',
    registrationDate: row.registrationDate ?? '',
    makeModel: row.model ? `${row.make} ( ${row.model} )` : row.make,
    gvw: row.gvw,
    insuranceCompany: row.insuranceCompany,
    policyNo: row.policyNo,
    taxTo: row.taxTo ?? '',
  }
}

/** Vehicles whose insurance ends between the two 'YYYY-MM-DD' dates, by vehicle no. */
export async function listInsuranceExpiry(fromDate: string, toDate: string) {
  return (await findInsuranceExpiring(fromDate, toDate)).map(toRow)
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

/**
 * The report as a document for a download: letterhead, then the table. Word and Excel get every
 * column on A4 landscape; the PDF only the columns with a pdfWidth, on A4 portrait.
 */
export async function buildInsuranceExpiryReport(fromDate: string, toDate: string, forPdf: boolean): Promise<ResolvedForm> {
  const columns = forPdf
    ? INSURANCE_EXPIRY_COLUMNS.flatMap(({ pdfWidth, ...column }) => (pdfWidth ? [{ ...column, width: pdfWidth }] : []))
    : INSURANCE_EXPIRY_COLUMNS
  const [rows, companyName] = await Promise.all([listInsuranceExpiry(fromDate, toDate), getCompanyName()])
  const name = 'Vehicle Insurance Expiry Report'
  const range = `${display(fromDate)} to ${display(toDate)}`
  return {
    name,
    fileName: `${name} ${range}`.replace(/[\\/:*?"<>|]/g, '-'),
    landscape: !forPdf,
    blocks: [
      line(companyName.toUpperCase(), 'lg', true),
      line(COMPANY_REPORT_ADDRESS, 'sm', true),
      line(`${name}: ${range}`, 'md'),
      {
        kind: 'table',
        widths: columns.map((column) => column.width),
        header: columns.map((column) => column.header),
        shadedHeader: true,
        size: forPdf ? 'md' : 'sm',
        border: false,
        rows: rows.map((row) => columns.map((column) => plain(row[column.key]))),
      },
      ...(rows.length ? [] : [line('No vehicle insurance expires in this period.', 'md')]),
    ],
  }
}

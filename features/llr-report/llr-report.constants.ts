import type { LlrExpiryRow } from './llr-report.types'

/** The report's columns, in order, for the page's table and every download. `width` is the share of the page width (they add up to 100). */
export const LLR_EXPIRY_COLUMNS: { key: keyof LlrExpiryRow; header: string; width: number }[] = [
  { key: 'fullName', header: 'Full Name', width: 30 },
  { key: 'birthDate', header: 'Birth Date', width: 14 },
  { key: 'licenceNo', header: 'Licence No', width: 16 },
  { key: 'vehicleClass', header: 'Class', width: 24 },
  { key: 'expiryDate', header: 'Expiry Date', width: 16 },
]

/** /admin/llrExpiryReport/download?format=pdf&fromDate=2026-01-01&toDate=2026-01-31 */
export const llrExpiryDownloadPath = (format: string, fromDate: string, toDate: string) =>
  `/admin/llrExpiryReport/download?${new URLSearchParams({ format, fromDate, toDate })}`

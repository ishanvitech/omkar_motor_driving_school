import type { TaxExpiryRow } from './vehicle-tax-report.types'

/** The report's columns, in order, for the page's table and every download. `width` is the share of the page width (they add up to 100). */
export const TAX_EXPIRY_COLUMNS: { key: keyof TaxExpiryRow; header: string; width: number }[] = [
  { key: 'ownerName', header: 'Full Name', width: 36 },
  { key: 'phoneNo', header: 'Phone No', width: 14 },
  { key: 'vehicleNo', header: 'Vehicle No', width: 16 },
  { key: 'taxFrom', header: 'Tax From Date', width: 17 },
  { key: 'taxTo', header: 'Tax To Date', width: 17 },
]

/** /admin/vehicleTaxExpiryReport/download?format=pdf&fromDate=2026-01-01&toDate=2026-01-31 */
export const taxExpiryDownloadPath = (format: string, fromDate: string, toDate: string) =>
  `/admin/vehicleTaxExpiryReport/download?${new URLSearchParams({ format, fromDate, toDate })}`

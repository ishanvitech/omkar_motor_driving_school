import type { PucExpiryRow } from './vehicle-puc-report.types'

/** The report's columns, in order, for the page's table and every download. `width` is the share of the page width (they add up to 100). */
export const PUC_EXPIRY_COLUMNS: { key: keyof PucExpiryRow; header: string; width: number }[] = [
  { key: 'ownerName', header: 'Full Name', width: 36 },
  { key: 'phoneNo', header: 'Phone No', width: 14 },
  { key: 'vehicleNo', header: 'Vehicle No', width: 16 },
  { key: 'pucFrom', header: 'PUC From Date', width: 17 },
  { key: 'pucTo', header: 'PUC To Date', width: 17 },
]

/** /admin/vehiclePucExpiryReport/download?format=pdf&fromDate=2026-01-01&toDate=2026-01-31 */
export const pucExpiryDownloadPath = (format: string, fromDate: string, toDate: string) =>
  `/admin/vehiclePucExpiryReport/download?${new URLSearchParams({ format, fromDate, toDate })}`

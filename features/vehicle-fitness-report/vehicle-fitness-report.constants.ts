import type { FitnessExpiryRow } from './vehicle-fitness-report.types'

/** The report's columns, in order, for the page's table and every download. `width` is the share of the page width (they add up to 100). */
export const FITNESS_EXPIRY_COLUMNS: { key: keyof FitnessExpiryRow; header: string; width: number }[] = [
  { key: 'ownerName', header: 'Full Name', width: 36 },
  { key: 'phoneNo', header: 'Phone No', width: 14 },
  { key: 'vehicleNo', header: 'Vehicle No', width: 16 },
  { key: 'fitnessFrom', header: 'Fitness From Date', width: 17 },
  { key: 'fitnessTo', header: 'Fitness To Date', width: 17 },
]

/** /admin/vehicleFitnessExpiryReport/download?format=pdf&fromDate=2026-01-01&toDate=2026-01-31 */
export const fitnessExpiryDownloadPath = (format: string, fromDate: string, toDate: string) =>
  `/admin/vehicleFitnessExpiryReport/download?${new URLSearchParams({ format, fromDate, toDate })}`

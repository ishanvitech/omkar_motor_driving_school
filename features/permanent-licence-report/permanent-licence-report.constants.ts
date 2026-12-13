import type { ReportColumn } from '@/features/report/report.types'
import type { PermanentLicenceRow } from './permanent-licence-report.types'

/** The columns of the old PermenantLicReport.rdlc, in order */
export const PERMANENT_LICENCE_COLUMNS: ReportColumn<PermanentLicenceRow>[] = [
  { key: 'fullName', header: 'Full Name', width: 30 },
  { key: 'birthDate', header: 'Birth Date', width: 14 },
  { key: 'licenceNo', header: 'Licence No.', width: 16 },
  { key: 'vehicleClass', header: 'Class', width: 24 },
  { key: 'expiryDate', header: 'Expiry Date', width: 16 },
]

/** /admin/permanentLicenceExpiryReport/download?format=pdf&fromDate=…&toDate=… */
export const permanentLicenceDownloadPath = (format: string, fromDate: string, toDate: string) =>
  `/admin/permanentLicenceExpiryReport/download?${new URLSearchParams({ format, fromDate, toDate })}`

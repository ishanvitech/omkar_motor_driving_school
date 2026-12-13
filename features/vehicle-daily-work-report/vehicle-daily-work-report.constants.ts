import type { ReportColumn } from '@/features/report/report.types'
import type { VehicleDailyWorkRow } from './vehicle-daily-work-report.types'

/** The columns of the old VehicleDailyWork.rdlc, in order */
export const VEHICLE_DAILY_WORK_COLUMNS: ReportColumn<VehicleDailyWorkRow>[] = [
  { key: 'inwardId', header: 'Inward Id', width: 8 },
  { key: 'vehicleNo', header: 'Vehicle No', width: 12 },
  { key: 'firstName', header: 'First Name', width: 11 },
  { key: 'middleName', header: 'Middle Name', width: 11 },
  { key: 'lastName', header: 'Last Name', width: 11 },
  { key: 'isSubmitted', header: 'Is Submitted', width: 8 },
  { key: 'isReady', header: 'Is Ready', width: 7 },
  { key: 'isIssued', header: 'Is Issued', width: 7 },
  { key: 'issuedTo', header: 'Issued To', width: 11 },
  { key: 'pendingReason', header: 'Pending Reason', width: 14 },
]

/** /admin/vehicleDailyWorkReport/download?format=pdf&fromDate=…&toDate=… */
export const vehicleDailyWorkDownloadPath = (format: string, fromDate: string, toDate: string) =>
  `/admin/vehicleDailyWorkReport/download?${new URLSearchParams({ format, fromDate, toDate })}`

/** /admin/branchwiseVehicleDailyWorkReport/download?format=pdf&fromDate=…&toDate=…&branchId=1 */
export const branchwiseVehicleDailyWorkDownloadPath = (format: string, fromDate: string, toDate: string, branchId: number) =>
  `/admin/branchwiseVehicleDailyWorkReport/download?${new URLSearchParams({ format, fromDate, toDate, branchId: String(branchId) })}`

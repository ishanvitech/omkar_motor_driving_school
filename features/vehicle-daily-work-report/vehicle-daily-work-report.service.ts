import 'server-only'
import { buildReportDocument } from '@/features/report/report.document'
import type { ReportRange } from '@/features/report/report.schema'
import { VEHICLE_DAILY_WORK_COLUMNS } from './vehicle-daily-work-report.constants'
import { findVehicleDailyWork } from './vehicle-daily-work-report.repository'
import type { VehicleDailyWorkRow } from './vehicle-daily-work-report.types'

/** Older records store '.' for a missing name part */
const namePart = (part: string) => (/^[.\s]*$/.test(part) ? '' : part.toUpperCase())

/** `branchId` null: every branch, as the old Vehicle Daily Work report showed */
export async function listVehicleDailyWork({ fromDate, toDate }: ReportRange, branchId: number | null): Promise<VehicleDailyWorkRow[]> {
  return (await findVehicleDailyWork(fromDate, toDate, branchId)).map((row) => ({
    ...row,
    firstName: namePart(row.firstName),
    middleName: namePart(row.middleName),
    lastName: namePart(row.lastName),
  }))
}

export async function buildVehicleDailyWorkReport(range: ReportRange, branchId: number | null, subtitle?: string) {
  return buildReportDocument({
    name: subtitle ? 'Branchwise Vehicle Daily Work Report' : 'Vehicle Daily Work Report',
    ...range,
    subtitle,
    columns: VEHICLE_DAILY_WORK_COLUMNS,
    rows: await listVehicleDailyWork(range, branchId),
    emptyMessage: 'No vehicle work was entered in this period.',
    // Ten columns: printed sideways
    landscape: true,
  })
}

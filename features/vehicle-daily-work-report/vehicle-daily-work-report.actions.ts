'use server'

import { actionSuccess, type ActionResult } from '@/lib/actions/action-result'
import { runAction } from '@/lib/actions/run-action'
import { branchReportRangeSchema, reportRangeSchema } from '@/features/report/report.schema'
import { listVehicleDailyWork } from './vehicle-daily-work-report.service'
import type { VehicleDailyWorkRow } from './vehicle-daily-work-report.types'

// Server Actions for the Vehicle Daily Work and Branchwise Vehicle Daily Work report pages

const found = (rows: VehicleDailyWorkRow[]) => `${rows.length} vehicle entr${rows.length === 1 ? 'y' : 'ies'} found.`

export async function loadVehicleDailyWorkReport(input: unknown): Promise<ActionResult<VehicleDailyWorkRow[]>> {
  return runAction(input, { name: 'vehicleDailyWorkReport.load', schema: reportRangeSchema }, async (range) => {
    const rows = await listVehicleDailyWork(range, null)
    return actionSuccess(found(rows), rows)
  })
}

export async function loadBranchwiseVehicleDailyWorkReport(input: unknown): Promise<ActionResult<VehicleDailyWorkRow[]>> {
  return runAction(input, { name: 'vehicleDailyWorkReport.loadBranchwise', schema: branchReportRangeSchema }, async (range) => {
    const rows = await listVehicleDailyWork(range, range.branchId)
    return actionSuccess(found(rows), rows)
  })
}

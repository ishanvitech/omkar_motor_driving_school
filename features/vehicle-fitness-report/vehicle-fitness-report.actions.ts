'use server'

import { actionSuccess, type ActionResult } from '@/lib/actions/action-result'
import { runAction } from '@/lib/actions/run-action'
import { fitnessExpiryReportSchema } from './vehicle-fitness-report.schema'
import { listFitnessExpiry } from './vehicle-fitness-report.service'
import type { FitnessExpiryRow } from './vehicle-fitness-report.types'

// Server Action for the Vehicle Fitness Expiry report page

/** The vehicles whose fitness ends between fromDate and toDate ('YYYY-MM-DD') */
export async function loadFitnessExpiryReport(input: unknown): Promise<ActionResult<FitnessExpiryRow[]>> {
  return runAction(input, { name: 'vehicleFitnessReport.load', schema: fitnessExpiryReportSchema }, async ({ fromDate, toDate }) => {
    const rows = await listFitnessExpiry(fromDate, toDate)
    return actionSuccess(`${rows.length} vehicle${rows.length === 1 ? '' : 's'} found.`, rows)
  })
}

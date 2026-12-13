'use server'

import { actionSuccess, type ActionResult } from '@/lib/actions/action-result'
import { runAction } from '@/lib/actions/run-action'
import { pucExpiryReportSchema } from './vehicle-puc-report.schema'
import { listPucExpiry } from './vehicle-puc-report.service'
import type { PucExpiryRow } from './vehicle-puc-report.types'

// Server Action for the Vehicle PUC Expiry report page

/** The vehicles whose PUC ends between fromDate and toDate ('YYYY-MM-DD') */
export async function loadPucExpiryReport(input: unknown): Promise<ActionResult<PucExpiryRow[]>> {
  return runAction(input, { name: 'vehiclePucReport.load', schema: pucExpiryReportSchema }, async ({ fromDate, toDate }) => {
    const rows = await listPucExpiry(fromDate, toDate)
    return actionSuccess(`${rows.length} vehicle${rows.length === 1 ? '' : 's'} found.`, rows)
  })
}

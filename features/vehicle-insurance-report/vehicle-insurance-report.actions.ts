'use server'

import { actionSuccess, type ActionResult } from '@/lib/actions/action-result'
import { runAction } from '@/lib/actions/run-action'
import { insuranceExpiryReportSchema } from './vehicle-insurance-report.schema'
import { listInsuranceExpiry } from './vehicle-insurance-report.service'
import type { InsuranceExpiryRow } from './vehicle-insurance-report.types'

// Server Action for the Vehicle Insurance Expiry report page

/** The vehicles whose insurance ends between fromDate and toDate ('YYYY-MM-DD') */
export async function loadInsuranceExpiryReport(input: unknown): Promise<ActionResult<InsuranceExpiryRow[]>> {
  return runAction(input, { name: 'vehicleInsuranceReport.load', schema: insuranceExpiryReportSchema }, async ({ fromDate, toDate }) => {
    const rows = await listInsuranceExpiry(fromDate, toDate)
    return actionSuccess(`${rows.length} vehicle${rows.length === 1 ? '' : 's'} found.`, rows)
  })
}

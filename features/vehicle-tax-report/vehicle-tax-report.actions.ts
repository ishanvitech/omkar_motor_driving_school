'use server'

import { actionSuccess, type ActionResult } from '@/lib/actions/action-result'
import { runAction } from '@/lib/actions/run-action'
import { taxExpiryReportSchema } from './vehicle-tax-report.schema'
import { listTaxExpiry } from './vehicle-tax-report.service'
import type { TaxExpiryRow } from './vehicle-tax-report.types'

// Server Action for the Vehicle Tax Expiry report page

/** The vehicles whose tax ends between fromDate and toDate ('YYYY-MM-DD') */
export async function loadTaxExpiryReport(input: unknown): Promise<ActionResult<TaxExpiryRow[]>> {
  return runAction(input, { name: 'vehicleTaxReport.load', schema: taxExpiryReportSchema }, async ({ fromDate, toDate }) => {
    const rows = await listTaxExpiry(fromDate, toDate)
    return actionSuccess(`${rows.length} vehicle${rows.length === 1 ? '' : 's'} found.`, rows)
  })
}

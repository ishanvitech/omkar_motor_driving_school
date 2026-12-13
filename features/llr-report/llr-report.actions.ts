'use server'

import { actionSuccess, type ActionResult } from '@/lib/actions/action-result'
import { runAction } from '@/lib/actions/run-action'
import { llrExpiryReportSchema } from './llr-report.schema'
import { listLlrExpiry } from './llr-report.service'
import type { LlrExpiryRow } from './llr-report.types'

// Server Action for the LLR Expiry report page

/** The learning licences that expire between fromDate and toDate ('YYYY-MM-DD') */
export async function loadLlrExpiryReport(input: unknown): Promise<ActionResult<LlrExpiryRow[]>> {
  return runAction(input, { name: 'llrReport.load', schema: llrExpiryReportSchema }, async ({ fromDate, toDate }) => {
    const rows = await listLlrExpiry(fromDate, toDate)
    return actionSuccess(`${rows.length} licence${rows.length === 1 ? '' : 's'} found.`, rows)
  })
}

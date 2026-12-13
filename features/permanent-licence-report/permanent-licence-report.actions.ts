'use server'

import { actionSuccess, type ActionResult } from '@/lib/actions/action-result'
import { runAction } from '@/lib/actions/run-action'
import { reportRangeSchema } from '@/features/report/report.schema'
import { listPermanentLicenceExpiry } from './permanent-licence-report.service'
import type { PermanentLicenceRow } from './permanent-licence-report.types'

// Server Action for the Permanent Licence Expiry report page

export async function loadPermanentLicenceReport(input: unknown): Promise<ActionResult<PermanentLicenceRow[]>> {
  return runAction(input, { name: 'permanentLicenceReport.load', schema: reportRangeSchema }, async (range) => {
    const rows = await listPermanentLicenceExpiry(range)
    return actionSuccess(`${rows.length} licence${rows.length === 1 ? '' : 's'} found.`, rows)
  })
}

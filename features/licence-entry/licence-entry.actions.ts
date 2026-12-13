'use server'

import { actionFailure, actionSuccess, MESSAGES, type ActionResult } from '@/lib/actions/action-result'
import { runAction } from '@/lib/actions/run-action'
import { getAdminSession } from '@/lib/auth/session'
import { licenceTypeName } from './licence-entry.constants'
import { licenceStudentSchema, saveLicenceEntrySchema } from './licence-entry.schema'
import { createLicenceEntry, getLicenceStudent } from './licence-entry.service'
import type { LicenceEntry, LicenceStudent } from './licence-entry.types'

// Server Actions for the Licence Entry page

/** Fills the form after an inward ID is typed */
export async function loadLicenceStudent(input: unknown): Promise<ActionResult<LicenceStudent>> {
  return runAction(input, { name: 'licenceEntry.load', schema: licenceStudentSchema }, async ({ inwardId }) => {
    const student = await getLicenceStudent(inwardId)
    const name = [student.firstName, student.middleName, student.lastName].filter(Boolean).join(' ')
    return actionSuccess(`Student "${name}" loaded.`, student)
  })
}

export async function saveLicenceEntry(input: unknown): Promise<ActionResult<LicenceEntry>> {
  return runAction(input, { name: 'licenceEntry.create', schema: saveLicenceEntrySchema }, async (values) => {
    const session = await getAdminSession()
    if (!session) return actionFailure('UNAUTHORIZED', MESSAGES.unauthorized)
    const entry = await createLicenceEntry(values, session.userId)
    return actionSuccess(
      `${licenceTypeName(entry.licenceTypeId)} "${entry.licenceNo}" saved for inward ID ${entry.inwardId}.`,
      entry,
    )
  })
}

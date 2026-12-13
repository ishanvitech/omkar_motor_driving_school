'use server'

import { actionSuccess, type ActionResult } from '@/lib/actions/action-result'
import { runAction } from '@/lib/actions/run-action'
import { issueLicenceSchema, licenceIssueStudentSchema } from './licence-issue.schema'
import { getLicenceIssueStudent, issueLicence } from './licence-issue.service'
import type { LicenceIssueStudent } from './licence-issue.types'

// Server Actions for the Licence Issue page

const fullName = (student: LicenceIssueStudent) =>
  [student.firstName, student.middleName, student.lastName].filter(Boolean).join(' ')

/** Fills the form after an inward ID is typed */
export async function loadLicenceIssueStudent(input: unknown): Promise<ActionResult<LicenceIssueStudent>> {
  return runAction(input, { name: 'licenceIssue.load', schema: licenceIssueStudentSchema }, async ({ inwardId }) => {
    const student = await getLicenceIssueStudent(inwardId)
    const waiting = student.licences.filter((licence) => !licence.issued).length
    const message =
      waiting > 0
        ? `${fullName(student)}: ${waiting} licence${waiting > 1 ? 's' : ''} waiting to be issued.`
        : `${fullName(student)}: no licence is waiting to be issued.`
    return actionSuccess(message, student)
  })
}

export async function saveLicenceIssue(input: unknown): Promise<ActionResult<LicenceIssueStudent>> {
  return runAction(input, { name: 'licenceIssue.issue', schema: issueLicenceSchema }, async (values) => {
    const { student, licence } = await issueLicence(values)
    return actionSuccess(`${licence.licenceType} "${licence.licenceNo}" issued to ${fullName(student)}.`, student)
  })
}

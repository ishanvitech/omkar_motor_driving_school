import 'server-only'
import dayjs from 'dayjs'
import { AppError, conflictError, notFoundError } from '@/lib/actions/app-error'
import { MESSAGES } from '@/lib/actions/action-result'
import { transaction } from '@/lib/db/query'
import { licenceTypeName } from '@/features/licence-entry/licence-entry.constants'
import { getStudentAccount } from '@/features/student-receipt/student-receipt.service'
import { findStudentLicences, markLicenceIssued, type StoredStudentLicence } from './licence-issue.repository'
import type { IssueLicenceInput } from './licence-issue.schema'
import type { LicenceIssueStudent, StudentLicence } from './licence-issue.types'

// Licence Issue: the school hands a licence entered on Licence Entry over to the student.
// The old page had no code behind its button; this uses the old CommonDataBL.IssueLicence
// (Isissued = 'Y', dateofissue) for a licence that hasn't been handed over yet.

const toLicence = (row: StoredStudentLicence): StudentLicence => ({
  id: Number(row.id),
  licenceTypeId: Number(row.licenceTypeId ?? 0),
  licenceType: licenceTypeName(Number(row.licenceTypeId ?? 0)) || 'Licence',
  licenceNo: row.licenceNo,
  classes: row.classes,
  rtoIssueDate: row.rtoIssueDate,
  issued: row.isIssued.toUpperCase() === 'Y',
  issuedOn: row.issuedOn,
})

/** Throws NOT_FOUND when the inward ID isn't a student's */
export async function getLicenceIssueStudent(inwardId: number): Promise<LicenceIssueStudent> {
  const [account, licences] = await Promise.all([getStudentAccount(inwardId), findStudentLicences(inwardId)])
  return {
    inwardId: account.inwardId,
    firstName: account.firstName,
    middleName: account.middleName,
    lastName: account.lastName,
    birthDate: account.birthDate,
    balanceAmount: account.balanceAmount,
    licences: licences.map(toLicence),
  }
}

/** Marks the licence as handed over and returns the student with their licences after it */
export async function issueLicence(input: IssueLicenceInput): Promise<{ student: LicenceIssueStudent; licence: StudentLicence }> {
  await transaction(async (db) => {
    const licence = (await findStudentLicences(input.inwardId, db, true)).map(toLicence).find((row) => row.id === input.licenceId)
    if (!licence) throw notFoundError('This licence is not entered for the student. Please reload and try again.')
    if (licence.issued) {
      const on = licence.issuedOn ? ` on ${dayjs(licence.issuedOn).format('DD/MM/YYYY')}` : ''
      throw conflictError(`${licence.licenceType} "${licence.licenceNo}" was already issued${on}.`, {
        licenceId: 'This licence is already issued.',
      })
    }
    if (licence.rtoIssueDate && dayjs(input.issuedOn).isBefore(licence.rtoIssueDate, 'day')) {
      throw new AppError('VALIDATION', MESSAGES.validation, {
        issuedOn: `Date cannot be before the RTO issue date (${dayjs(licence.rtoIssueDate).format('DD/MM/YYYY')}).`,
      })
    }
    await markLicenceIssued(licence.id, input.inwardId, input.issuedOn, db)
  })

  const student = await getLicenceIssueStudent(input.inwardId)
  const licence = student.licences.find((row) => row.id === input.licenceId)
  if (!licence) throw notFoundError('This licence is not entered for the student.')
  return { student, licence }
}

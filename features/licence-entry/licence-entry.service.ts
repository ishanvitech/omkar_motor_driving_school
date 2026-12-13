import 'server-only'
import { AppError, notFoundError } from '@/lib/actions/app-error'
import { transaction, type Db } from '@/lib/db/query'
import { findStudentEntry } from '@/features/student-receipt/student-receipt.repository'
import { findUserBranchId } from '@/features/user/user.repository'
import { LEARNING_LICENCE_ID, RDL_DDL_ID } from './licence-entry.constants'
import {
  findStudentRdlDdl,
  insertLicenceEntry,
  lockNextLicenceEntryId,
  updateLearningLicence,
} from './licence-entry.repository'
import type { SaveLicenceEntryInput } from './licence-entry.schema'
import type { LicenceEntry, LicenceStudent } from './licence-entry.types'

// Licence Entry (old LicenceEntry.aspx): records a licence the RTO issued to a student.
//  - RDL/DDL only for a student who registered for it ("Student is Not For RDL/DDL.")
//  - A learning licence is also written to the student's enrolment (learninglicno and dates)

const notAStudent = (inwardId: number) => notFoundError(`No student has inward ID ${inwardId}.`)

async function loadStudent(inwardId: number, db?: Db, lock = false): Promise<LicenceStudent | null> {
  const [entry, rdlDdl] = await Promise.all([findStudentEntry(inwardId, db, lock), findStudentRdlDdl(inwardId, db)])
  if (!entry) return null
  return {
    inwardId: Number(entry.inwardId),
    firstName: entry.firstName,
    middleName: entry.middleName,
    lastName: entry.lastName,
    birthDate: entry.birthDate,
    classes: entry.typeOfWork
      .split(',')
      .map((name) => name.trim())
      .filter(Boolean),
    rdlDdl: rdlDdl === 'Yes',
  }
}

export async function getLicenceStudent(inwardId: number): Promise<LicenceStudent> {
  const student = await loadStudent(inwardId)
  if (!student) throw notAStudent(inwardId)
  return student
}

export async function createLicenceEntry(input: SaveLicenceEntryInput, userId: number): Promise<LicenceEntry> {
  return transaction(async (db) => {
    // Locking the student's entry first keeps two saves for them in order
    const student = await loadStudent(input.inwardId, db, true)
    if (!student) throw notAStudent(input.inwardId)
    if (input.licenceTypeId === RDL_DDL_ID && !student.rdlDdl) {
      throw new AppError('VALIDATION', 'This student did not register for RDL/DDL.', {
        licenceTypeId: 'This student did not register for RDL/DDL.',
      })
    }

    const id = await lockNextLicenceEntryId(db)
    const branchId = await findUserBranchId(userId, db)
    const licence = { licenceNo: input.licenceNo, issueDate: input.issueDate, expiryDate: input.expiryDate }
    await insertLicenceEntry(
      {
        id,
        inwardId: input.inwardId,
        licenceTypeId: input.licenceTypeId,
        branchId,
        ...licence,
        classes: input.classes.join(','),
        entryDate: input.entryDate,
      },
      db,
    )
    if (input.licenceTypeId === LEARNING_LICENCE_ID) await updateLearningLicence(input.inwardId, licence, db)

    return { id, inwardId: input.inwardId, licenceTypeId: input.licenceTypeId, licenceNo: input.licenceNo }
  })
}

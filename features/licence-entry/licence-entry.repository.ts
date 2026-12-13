import 'server-only'
import { execute, queryOne, type Db } from '@/lib/db/query'

// SQL for `studenttransaction`: one row per licence (learning, permanent, RDL/DDL) entered for a
// student, linked by InwardID. No AUTO_INCREMENT or keys, so TransID is MAX + 1 under a lock.

/** The next free TransID. Call inside a transaction; the lock holds until it ends. */
export async function lockNextLicenceEntryId(db: Db) {
  const row = await queryOne<{ nextId: number }>(
    'SELECT COALESCE(MAX(TransID), 0) + 1 AS nextId FROM studenttransaction FOR UPDATE',
    [],
    db,
  )
  return Number(row?.nextId ?? 1)
}

/** student.rdlddl for the inward ID: 'Yes' when they registered for RDL/DDL; null when no student row */
export async function findStudentRdlDdl(inwardId: number, db?: Db) {
  const row = await queryOne<{ rdlDdl: string | null }>(
    'SELECT TRIM(COALESCE(rdlddl, \'\')) AS rdlDdl FROM student WHERE inwardid = ? LIMIT 1',
    [inwardId],
    db,
  )
  return row ? row.rdlDdl ?? '' : null
}

export function insertLicenceEntry(
  entry: {
    id: number
    inwardId: number
    licenceTypeId: number
    branchId: number | null
    licenceNo: string
    issueDate: string
    expiryDate: string
    classes: string
    entryDate: string
  },
  db: Db,
) {
  return execute(
    `INSERT INTO studenttransaction (TransID, InwardID, Typeofwork, BranchID, licno, issuedate, expirydate, class, Isissued, dateofentry)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'N', ?)`,
    [
      entry.id,
      entry.inwardId,
      entry.licenceTypeId,
      entry.branchId,
      entry.licenceNo,
      entry.issueDate,
      entry.expiryDate,
      entry.classes,
      entry.entryDate,
    ],
    db,
  )
}

/** A learning licence is also kept on the student's enrolment */
export function updateLearningLicence(
  inwardId: number,
  licence: { licenceNo: string; issueDate: string; expiryDate: string },
  db: Db,
) {
  return execute(
    `UPDATE studentenrolldetails SET learninglicno = ?, learninglic_issuedate = ?, learninglic_expirydate = ?
     WHERE InwardID = ?`,
    [licence.licenceNo, licence.issueDate, licence.expiryDate, inwardId],
    db,
  )
}

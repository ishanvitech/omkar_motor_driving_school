import 'server-only'
import { execute, query, type Db } from '@/lib/db/query'

// SQL for handing over a licence: `studenttransaction`.Isissued and dateofissue
// (the old CommonDataBL.IssueLicence)

export interface StoredStudentLicence {
  id: number
  licenceTypeId: number | null
  licenceNo: string
  classes: string
  rtoIssueDate: string | null
  isIssued: string
  issuedOn: string | null
}

/** The student's licences, oldest first. `lock` holds them until the transaction ends. */
export function findStudentLicences(inwardId: number, db?: Db, lock = false) {
  return query<StoredStudentLicence>(
    `SELECT TransID AS id, Typeofwork AS licenceTypeId, TRIM(COALESCE(licno, '')) AS licenceNo,
            TRIM(COALESCE(class, '')) AS classes, DATE_FORMAT(issuedate, '%Y-%m-%d') AS rtoIssueDate,
            TRIM(COALESCE(Isissued, '')) AS isIssued, DATE_FORMAT(dateofissue, '%Y-%m-%d') AS issuedOn
     FROM studenttransaction WHERE InwardID = ? ORDER BY TransID${lock ? ' FOR UPDATE' : ''}`,
    [inwardId],
    db,
  )
}

export function markLicenceIssued(licenceId: number, inwardId: number, issuedOn: string, db: Db) {
  return execute(
    `UPDATE studenttransaction SET Isissued = 'Y', dateofissue = ? WHERE TransID = ? AND InwardID = ?`,
    [issuedOn, licenceId, inwardId],
    db,
  )
}

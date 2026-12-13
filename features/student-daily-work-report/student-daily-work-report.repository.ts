import 'server-only'
import { query, type Db } from '@/lib/db/query'

// SQL for the Student Daily Work report (old sp_CashInward_SelectRow_StudentDailywork_Report and its
// branch-wise version): the students' `cashinward` entries (IsStudentOrVehicle = 1) made in a date range.

export interface StoredStudentDailyWorkRow {
  inwardId: number
  firstName: string
  middleName: string
  lastName: string
  /** BIGINT as text; 0 or -1 when none was given */
  phoneNo: string | null
  typeOfWork: string
}

const text = (column: string) => `TRIM(COALESCE(${column}, ''))`

/** `branchId` null: every branch */
export function findStudentDailyWork(fromDate: string, toDate: string, branchId: number | null, db?: Db) {
  return query<StoredStudentDailyWorkRow>(
    `SELECT InwardId AS inwardId, ${text('Firstname')} AS firstName, ${text('Middlename')} AS middleName,
            ${text('Lastname')} AS lastName, CAST(Phoneno AS CHAR) AS phoneNo, ${text('TypeOfWork')} AS typeOfWork
     FROM cashinward
     WHERE IsStudentOrVehicle = 1 AND Dateofwork >= ? AND Dateofwork < DATE_ADD(?, INTERVAL 1 DAY)
       ${branchId === null ? '' : 'AND BranchID = ?'}
     ORDER BY Dateofwork, InwardId`,
    branchId === null ? [fromDate, toDate] : [fromDate, toDate, branchId],
    db,
  )
}

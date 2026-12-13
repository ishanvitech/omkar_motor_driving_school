import 'server-only'
import { queryOne, type Db } from '@/lib/db/query'

// SQL for a student's `cashinward` entry (IsStudentOrVehicle = 1). The payments themselves are in
// `inwarddetails`: see features/inward-payment. Names here match the `student` table row exactly.

export interface StoredStudentEntry {
  inwardId: number
  firstName: string
  middleName: string
  lastName: string
  birthDate: string | null
  enrollmentDate: string | null
  /** DECIMAL comes back as a string */
  totalAmount: string
  address: string
  /** 0 or -1 when none was given */
  phoneNo: string | null
  /** The classes being learnt, as text, e.g. 'MOTOR CYCLE WITH GEAR,LIGHT MOTOR VEHICLE-NT' */
  typeOfWork: string
}

/** A student's entry, or null. `lock` holds the row until the transaction ends. */
export function findStudentEntry(inwardId: number, db?: Db, lock = false) {
  return queryOne<StoredStudentEntry>(
    `SELECT InwardId AS inwardId, TRIM(COALESCE(Firstname, '')) AS firstName,
            TRIM(COALESCE(Middlename, '')) AS middleName, TRIM(COALESCE(Lastname, '')) AS lastName,
            DATE_FORMAT(Birthdate, '%Y-%m-%d') AS birthDate, DATE_FORMAT(Dateofwork, '%Y-%m-%d') AS enrollmentDate,
            TotalAmount AS totalAmount, TRIM(COALESCE(Address1, '')) AS address, CAST(Phoneno AS CHAR) AS phoneNo,
            TRIM(COALESCE(TypeOfWork, '')) AS typeOfWork
     FROM cashinward WHERE InwardId = ? AND IsStudentOrVehicle = 1 LIMIT 1${lock ? ' FOR UPDATE' : ''}`,
    [inwardId],
    db,
  )
}

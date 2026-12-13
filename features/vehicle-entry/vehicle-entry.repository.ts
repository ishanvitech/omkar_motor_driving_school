import 'server-only'
import { execute, queryOne, type Db } from '@/lib/db/query'

// SQL for where a vehicle's `cashinward` entry is in the office's flow (IsReady, Isissued …).
// The entry itself is created on Vehicle Daily Work: see features/vehicle-work.

export interface StoredVehicleInward {
  inwardId: number
  firstName: string
  middleName: string
  lastName: string
  address: string
  /** BIGINT as text; 0 or -1 when none was given */
  phoneNo: string | null
  dateOfWork: string | null
  typeOfWork: string
  otherTypeOfWork: string
  docSubmitted: string
  otherDocSubmitted: string
  vehicleNo: string
  vehicleClass: string
  totalAmount: string
  isReady: string
  isIssued: string
  issuedTo: string
  issuedOn: string | null
  pendingReason: string
}

const text = (column: string) => `TRIM(COALESCE(${column}, ''))`

/** The vehicle entry, or null. `lock` holds the row until the transaction ends. */
export function findVehicleInward(inwardId: number, db?: Db, lock = false) {
  return queryOne<StoredVehicleInward>(
    `SELECT InwardId AS inwardId, ${text('Firstname')} AS firstName, ${text('Middlename')} AS middleName,
            ${text('Lastname')} AS lastName, ${text('Address1')} AS address, CAST(Phoneno AS CHAR) AS phoneNo,
            DATE_FORMAT(Dateofwork, '%Y-%m-%d') AS dateOfWork, ${text('TypeOfWork')} AS typeOfWork,
            ${text('OtherTypeOfWork')} AS otherTypeOfWork, ${text('Docsubmitted')} AS docSubmitted,
            ${text('OtherDocSubmitted')} AS otherDocSubmitted, ${text('vehicleno')} AS vehicleNo,
            ${text('class')} AS vehicleClass, TotalAmount AS totalAmount, ${text('IsReady')} AS isReady,
            ${text('Isissued')} AS isIssued, ${text('Issuedto')} AS issuedTo,
            DATE_FORMAT(Issueddate, '%Y-%m-%d') AS issuedOn, ${text('pendingresons')} AS pendingReason
     FROM cashinward WHERE InwardId = ? AND IsStudentOrVehicle = 2 LIMIT 1${lock ? ' FOR UPDATE' : ''}`,
    [inwardId],
    db,
  )
}

/** Vehicle Entry (old CommonDataBL.updateDailyWorkReadyInfo with "Y" and no pending reason) */
export function markVehicleEntered(inwardId: number, db: Db) {
  return execute(
    `UPDATE cashinward SET IsReady = 'Y', pendingresons = '' WHERE InwardId = ? AND IsStudentOrVehicle = 2`,
    [inwardId],
    db,
  )
}

/** Vehicle Issue (old CommonDataBL.IssueVehicleDoc) */
export function markVehicleIssued(inwardId: number, issuedTo: string, issuedOn: string, db: Db) {
  return execute(
    `UPDATE cashinward SET Isissued = 'Y', Issuedto = ?, Issueddate = ? WHERE InwardId = ? AND IsStudentOrVehicle = 2`,
    [issuedTo, issuedOn, inwardId],
    db,
  )
}

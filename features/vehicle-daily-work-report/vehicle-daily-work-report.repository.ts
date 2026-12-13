import 'server-only'
import { query, type Db } from '@/lib/db/query'

// SQL for the Vehicle Daily Work report (old sp_CashInward_SelectRow_Report and its branch-wise
// version): the vehicles' `cashinward` entries (IsStudentOrVehicle = 2) made in a date range.

export type StoredVehicleDailyWorkRow = Record<
  'inwardId' | 'vehicleNo' | 'firstName' | 'middleName' | 'lastName' | 'isSubmitted' | 'isReady' | 'isIssued' | 'issuedTo' | 'pendingReason',
  string
>

const text = (column: string) => `TRIM(COALESCE(${column}, ''))`

/** `branchId` null: every branch */
export function findVehicleDailyWork(fromDate: string, toDate: string, branchId: number | null, db?: Db) {
  return query<StoredVehicleDailyWorkRow>(
    `SELECT CAST(InwardId AS CHAR) AS inwardId, ${text('vehicleno')} AS vehicleNo, ${text('Firstname')} AS firstName,
            ${text('Middlename')} AS middleName, ${text('Lastname')} AS lastName, ${text('IsSubmitted')} AS isSubmitted,
            ${text('IsReady')} AS isReady, ${text('Isissued')} AS isIssued, ${text('Issuedto')} AS issuedTo,
            ${text('pendingresons')} AS pendingReason
     FROM cashinward
     WHERE IsStudentOrVehicle = 2 AND Dateofwork >= ? AND Dateofwork < DATE_ADD(?, INTERVAL 1 DAY)
       ${branchId === null ? '' : 'AND BranchID = ?'}
     ORDER BY Dateofwork, InwardId`,
    branchId === null ? [fromDate, toDate] : [fromDate, toDate, branchId],
    db,
  )
}

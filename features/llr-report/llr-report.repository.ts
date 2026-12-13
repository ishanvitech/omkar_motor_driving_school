import 'server-only'
import { query, type Db } from '@/lib/db/query'

// SQL for the LLR Expiry report: learning licences whose expiry date falls in a date range.
// `studenttransaction` holds one row per learning licence (Typeofwork 1 = "Learning Licence" in
// `licencemaster`), joined to the `student` it was made for through InwardID.

/** Typeofwork of a learning licence (licencemaster.id) */
const LEARNING_LICENCE = 1

/** As stored: dates already 'DD/MM/YYYY' or null */
export interface StoredLlrExpiryRow {
  fullName: string | null
  birthDate: string | null
  licenceNo: string | null
  vehicleClass: string | null
  expiryDate: string | null
}

const day = (column: string) => `DATE_FORMAT(${column}, '%d/%m/%Y')`
const text = (column: string) => `TRIM(COALESCE(${column}, ''))`

/** Learning licences expiring between the two 'YYYY-MM-DD' dates (both included), by expiry date then name */
export function findLlrExpiring(fromDate: string, toDate: string, db?: Db) {
  return query<StoredLlrExpiryRow>(
    `SELECT CONCAT_WS(' ', TRIM(s.traineefirstname), TRIM(s.traineemiddlename), TRIM(s.traineelasttname)) AS fullName,
            ${day('s.birthdate')} AS birthDate, ${text('t.licno')} AS licenceNo, ${text('t.class')} AS vehicleClass,
            ${day('t.expirydate')} AS expiryDate
     FROM studenttransaction t
     JOIN student s ON s.inwardid = t.InwardID
     WHERE t.Typeofwork = ${LEARNING_LICENCE}
       AND t.expirydate >= ? AND t.expirydate < DATE_ADD(?, INTERVAL 1 DAY)
     ORDER BY t.expirydate, fullName`,
    [fromDate, toDate],
    db,
  )
}

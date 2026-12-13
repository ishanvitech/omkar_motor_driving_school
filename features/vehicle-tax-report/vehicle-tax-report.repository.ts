import 'server-only'
import { query, type Db } from '@/lib/db/query'

// SQL for the Vehicle Tax Expiry report: vehicles whose tax ends in a date range

/** As stored: the phone is a number (0 / -1 mean none), dates already 'DD/MM/YYYY' or null */
export interface StoredTaxExpiryRow {
  vehicleNo: string
  ownerName: string
  phoneNo: number | string | null
  taxFrom: string | null
  taxTo: string | null
}

const day = (column: string) => `DATE_FORMAT(${column}, '%d/%m/%Y')`
/** The whole name when stored, otherwise its parts (as in the vehicles list) */
const OWNER_NAME = `COALESCE(NULLIF(TRIM(v.ownername), ''), CONCAT_WS(' ', TRIM(v.Firstname), TRIM(v.Middlename), TRIM(v.Lastname)))`

/** Vehicles whose tax ends between the two 'YYYY-MM-DD' dates (both included), by vehicle no. */
export function findTaxExpiring(fromDate: string, toDate: string, db?: Db) {
  return query<StoredTaxExpiryRow>(
    `SELECT v.vehicleno AS vehicleNo, ${OWNER_NAME} AS ownerName, v.phoneno AS phoneNo,
            ${day('t.taxfromdate')} AS taxFrom, ${day('t.taxtodate')} AS taxTo
     FROM tax t
     JOIN vehicalmaster v ON v.vehicleno = t.vehicalno
     WHERE t.taxtodate >= ? AND t.taxtodate < DATE_ADD(?, INTERVAL 1 DAY)
     ORDER BY v.vehicleno`,
    [fromDate, toDate],
    db,
  )
}

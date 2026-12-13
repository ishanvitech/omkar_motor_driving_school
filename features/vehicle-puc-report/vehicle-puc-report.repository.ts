import 'server-only'
import { query, type Db } from '@/lib/db/query'

// SQL for the Vehicle PUC Expiry report: vehicles whose PUC ends in a date range

/** As stored: the phone is a number (0 / -1 mean none), dates already 'DD/MM/YYYY' or null */
export interface StoredPucExpiryRow {
  vehicleNo: string
  ownerName: string
  phoneNo: number | string | null
  pucFrom: string | null
  pucTo: string | null
}

const day = (column: string) => `DATE_FORMAT(${column}, '%d/%m/%Y')`
/** The whole name when stored, otherwise its parts (as in the vehicles list) */
const OWNER_NAME = `COALESCE(NULLIF(TRIM(v.ownername), ''), CONCAT_WS(' ', TRIM(v.Firstname), TRIM(v.Middlename), TRIM(v.Lastname)))`

/** Vehicles whose PUC ends between the two 'YYYY-MM-DD' dates (both included), by vehicle no. */
export function findPucExpiring(fromDate: string, toDate: string, db?: Db) {
  return query<StoredPucExpiryRow>(
    `SELECT v.vehicleno AS vehicleNo, ${OWNER_NAME} AS ownerName, v.phoneno AS phoneNo,
            ${day('u.pucfromdate')} AS pucFrom, ${day('u.puctodate')} AS pucTo
     FROM puc u
     JOIN vehicalmaster v ON v.vehicleno = u.vehicalno
     WHERE u.puctodate >= ? AND u.puctodate < DATE_ADD(?, INTERVAL 1 DAY)
     ORDER BY v.vehicleno`,
    [fromDate, toDate],
    db,
  )
}

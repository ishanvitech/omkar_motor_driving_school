import 'server-only'
import { query, type Db } from '@/lib/db/query'

// SQL for the Vehicle Fitness Expiry report: vehicles whose fitness ends in a date range

/** As stored: the phone is a number (0 / -1 mean none), dates already 'DD/MM/YYYY' or null */
export interface StoredFitnessExpiryRow {
  vehicleNo: string
  ownerName: string
  phoneNo: number | string | null
  fitnessFrom: string | null
  fitnessTo: string | null
}

const day = (column: string) => `DATE_FORMAT(${column}, '%d/%m/%Y')`
/** The whole name when stored, otherwise its parts (as in the vehicles list) */
const OWNER_NAME = `COALESCE(NULLIF(TRIM(v.ownername), ''), CONCAT_WS(' ', TRIM(v.Firstname), TRIM(v.Middlename), TRIM(v.Lastname)))`

/** Vehicles whose fitness ends between the two 'YYYY-MM-DD' dates (both included), by vehicle no. */
export function findFitnessExpiring(fromDate: string, toDate: string, db?: Db) {
  return query<StoredFitnessExpiryRow>(
    `SELECT v.vehicleno AS vehicleNo, ${OWNER_NAME} AS ownerName, v.phoneno AS phoneNo,
            ${day('f.fitnessfromdate')} AS fitnessFrom, ${day('f.fitnesstodate')} AS fitnessTo
     FROM fitness f
     JOIN vehicalmaster v ON v.vehicleno = f.vehicalno
     WHERE f.fitnesstodate >= ? AND f.fitnesstodate < DATE_ADD(?, INTERVAL 1 DAY)
     ORDER BY v.vehicleno`,
    [fromDate, toDate],
    db,
  )
}

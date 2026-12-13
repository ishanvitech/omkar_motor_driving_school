import 'server-only'
import { query, type Db } from '@/lib/db/query'

// SQL for the Vehicle Insurance Expiry report: vehicles whose insurance (`insurence`) ends in a date range

/** As stored: phones are numbers (0 / -1 mean none), dates already 'DD/MM/YYYY' or null */
export interface StoredInsuranceExpiryRow {
  vehicleNo: string
  ownerName: string
  phoneNo: number | string | null
  ownerPhone: number | string | null
  insuranceFrom: string | null
  insuranceTo: string | null
  registrationDate: string | null
  make: string
  model: string
  gvw: string
  insuranceCompany: string
  policyNo: string
  taxTo: string | null
}

const day = (column: string) => `DATE_FORMAT(${column}, '%d/%m/%Y')`
const text = (column: string) => `TRIM(COALESCE(${column}, ''))`
/** The whole name when stored, otherwise its parts (as in the vehicles list) */
const OWNER_NAME = `COALESCE(NULLIF(TRIM(v.ownername), ''), CONCAT_WS(' ', TRIM(v.Firstname), TRIM(v.Middlename), TRIM(v.Lastname)))`

/** Vehicles whose insurance ends between the two 'YYYY-MM-DD' dates (both included), by vehicle no. */
export function findInsuranceExpiring(fromDate: string, toDate: string, db?: Db) {
  return query<StoredInsuranceExpiryRow>(
    `SELECT v.vehicleno AS vehicleNo, ${OWNER_NAME} AS ownerName, v.phoneno AS phoneNo, v.ownerphone AS ownerPhone,
            ${day('i.insurencefromdate')} AS insuranceFrom, ${day('i.insurencetodate')} AS insuranceTo,
            ${day('v.regdate')} AS registrationDate, ${text('v.make')} AS make, ${text('v.model')} AS model,
            ${text('v.rlw')} AS gvw, ${text('i.companyname')} AS insuranceCompany, ${text('i.policeno')} AS policyNo,
            ${day('t.taxtodate')} AS taxTo
     FROM insurence i
     JOIN vehicalmaster v ON v.vehicleno = i.vehicalno
     LEFT JOIN tax t ON t.vehicalno = v.vehicleno
     WHERE i.insurencetodate >= ? AND i.insurencetodate < DATE_ADD(?, INTERVAL 1 DAY)
     ORDER BY v.vehicleno`,
    [fromDate, toDate],
    db,
  )
}

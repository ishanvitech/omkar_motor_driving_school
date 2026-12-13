import 'server-only'
import { query, type Db } from '@/lib/db/query'
import { PERMANENT_LICENCE_ID } from '@/features/licence-entry/licence-entry.constants'

// SQL for the Permanent Licence Expiry report (old sp_PermenantLic_Report): the permanent licences
// entered on Licence Entry (`studenttransaction`, Typeofwork 2) that expire in a date range.

export interface StoredPermanentLicenceRow {
  fullName: string | null
  birthDate: string | null
  licenceNo: string | null
  vehicleClass: string | null
  expiryDate: string | null
}

const day = (column: string) => `DATE_FORMAT(${column}, '%d/%m/%Y')`

export function findPermanentLicencesExpiring(fromDate: string, toDate: string, db?: Db) {
  return query<StoredPermanentLicenceRow>(
    `SELECT CONCAT_WS(' ', TRIM(s.traineefirstname), TRIM(s.traineemiddlename), TRIM(s.traineelasttname)) AS fullName,
            ${day('s.birthdate')} AS birthDate, TRIM(COALESCE(t.licno, '')) AS licenceNo,
            TRIM(COALESCE(t.class, '')) AS vehicleClass, ${day('t.expirydate')} AS expiryDate
     FROM studenttransaction t
     JOIN student s ON s.inwardid = t.InwardID
     WHERE t.Typeofwork = ${PERMANENT_LICENCE_ID}
       AND t.expirydate >= ? AND t.expirydate < DATE_ADD(?, INTERVAL 1 DAY)
     ORDER BY t.expirydate, fullName`,
    [fromDate, toDate],
    db,
  )
}

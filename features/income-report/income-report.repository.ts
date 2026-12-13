import 'server-only'
import { query, type Db } from '@/lib/db/query'

// SQL for the Income report (old sp_Income_Report): every payment in `inwarddetails` received in a
// date range, students' and vehicles' alike, with the `cashinward` entry it was paid against.

export interface StoredIncomeRow {
  fullName: string | null
  typeOfWork: string | null
  vehicleNo: string | null
  /** DECIMAL comes back as a string */
  paidAmount: string | null
  receivedOn: string | null
}

export function findIncome(fromDate: string, toDate: string, db?: Db) {
  return query<StoredIncomeRow>(
    `SELECT CONCAT_WS(' ', TRIM(c.Firstname), TRIM(c.Middlename), TRIM(c.Lastname)) AS fullName,
            TRIM(COALESCE(c.TypeOfWork, '')) AS typeOfWork, TRIM(COALESCE(c.vehicleno, '')) AS vehicleNo,
            d.PaidAmount AS paidAmount, DATE_FORMAT(d.RecievedOn, '%d/%m/%Y') AS receivedOn
     FROM inwarddetails d
     LEFT JOIN cashinward c ON c.InwardId = d.InwardID
     WHERE d.RecievedOn >= ? AND d.RecievedOn < DATE_ADD(?, INTERVAL 1 DAY)
     ORDER BY d.RecievedOn, d.InwardDetailsID`,
    [fromDate, toDate],
    db,
  )
}

import 'server-only'
import { queryOne, type Db } from '@/lib/db/query'

// SQL for the dashboard's figures. Dates are 'YYYY-MM-DD'; `before` is not included.

export interface StoredDashboardCounts {
  totalVehicles: number
  studentsInPeriod: number
  /** DECIMAL comes back as a string */
  receivedInPeriod: string
}

export function findDashboardCounts(from: string, before: string, db?: Db) {
  return queryOne<StoredDashboardCounts>(
    `SELECT (SELECT COUNT(*) FROM vehicalmaster) AS totalVehicles,
            (SELECT COUNT(*) FROM student WHERE dateofenroll >= ? AND dateofenroll < ?) AS studentsInPeriod,
            (SELECT COALESCE(SUM(PaidAmount), 0) FROM inwarddetails
             WHERE RecievedOn >= ? AND RecievedOn < ?) AS receivedInPeriod`,
    [from, before, from, before],
    db,
  )
}

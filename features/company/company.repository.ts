import 'server-only'
import { queryOne, type Db } from '@/lib/db/query'
import type { Company } from './company.types'

// SQL for the `companymaster` table

export function findCompanyById(id: number, db?: Db) {
  return queryOne<Company>(
    'SELECT CompanyId AS id, companyname AS name FROM companymaster WHERE CompanyId = ? LIMIT 1',
    [id],
    db,
  )
}

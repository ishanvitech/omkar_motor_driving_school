import 'server-only'
import { queryOne, type Db } from '@/lib/db/query'
import { namedMasterRepository } from '@/lib/masters/named-master.repository'
import { COMPANY_ID } from '@/features/company/company.constants'

// SQL for the `branch` table. Every query is limited to the school's company (companyID = 1).
export const branchRepository = namedMasterRepository({
  table: 'branch',
  idColumn: 'BranchID',
  nameColumn: 'branchname',
  scope: { column: 'companyID', value: COMPANY_ID },
})

/** Tables that store a BranchID, with how to describe their rows in a message */
const BRANCH_REFERENCES = [
  { table: 'userbranchrolemapping', column: 'BranchID', noun: 'user' },
  { table: 'student', column: 'BranchId', noun: 'student' },
  { table: 'studentenrolldetails', column: 'BranchID', noun: 'student enrolment' },
  { table: 'studenttransaction', column: 'BranchID', noun: 'student transaction' },
  { table: 'cashinward', column: 'BranchID', noun: 'cash entry', plural: 'cash entries' },
] as const

/** How many rows in each referencing table point at this branch (only the non-zero ones) */
export async function countBranchReferences(branchId: number, db?: Db) {
  const counts = await Promise.all(
    BRANCH_REFERENCES.map(async (reference) => {
      const { table, column, noun } = reference
      const row = await queryOne<{ n: number }>(`SELECT COUNT(*) AS n FROM ${table} WHERE ${column} = ?`, [branchId], db)
      return { noun, plural: 'plural' in reference ? reference.plural : undefined, count: Number(row?.n ?? 0) }
    }),
  )
  return counts.filter(({ count }) => count > 0)
}

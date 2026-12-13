import 'server-only'
import { namedMasterService } from '@/lib/masters/named-master.service'
import { describeCounts } from '@/lib/masters/describe-counts'
import { branchRepository, countBranchReferences } from './branch.repository'

// Branches are referenced by id from users, students and cash entries, so a branch that is in use
// can't be deleted (those records would point at nothing). Renaming is fine: they store the id.
export const branchService = namedMasterService(branchRepository, {
  label: 'Branch',
  field: 'name',
  findUsages: async (id, db) => describeCounts(await countBranchReferences(id, db)),
})

export const listBranches = () => branchService.list()

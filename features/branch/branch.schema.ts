import * as yup from 'yup'
import { masterName, withRecordId } from '@/lib/masters/named-master.schema'

// Shared by the Branch popup (client) and its actions (server), so both apply the same rules.

/** Matches `branch.branchname VARCHAR(100)` */
export const BRANCH_NAME_MAX_LENGTH = 100

export const createBranchSchema = yup.object({
  // e.g. "Chikhili", "CHAKAN OFFICE"
  name: masterName({
    label: 'Branch name',
    max: BRANCH_NAME_MAX_LENGTH,
    allowedSymbols: String.raw`.,&()'/\-`,
    symbolsHint: ". , & ( ) ' / -",
  }),
})

export const updateBranchSchema = withRecordId(createBranchSchema)

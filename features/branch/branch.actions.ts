'use server'

import {
  createNamedRecord,
  deleteNamedRecord,
  updateNamedRecord,
  type NamedMasterActionConfig,
} from '@/lib/masters/named-master.actions'
import { createBranchSchema, updateBranchSchema } from './branch.schema'
import { branchService } from './branch.service'

// Server Actions for the Branch admin page. The company is always COMPANY_ID, so only the name is sent.

const config: NamedMasterActionConfig = {
  name: 'branch',
  label: 'Branch',
  createSchema: createBranchSchema,
  updateSchema: updateBranchSchema,
  service: branchService,
}

export async function addBranch(input: unknown) {
  return createNamedRecord(input, config)
}

export async function updateBranch(input: unknown) {
  return updateNamedRecord(input, config)
}

export async function deleteBranch(input: unknown) {
  return deleteNamedRecord(input, config)
}

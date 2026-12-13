import 'server-only'
import { notFoundError } from '@/lib/actions/app-error'
import { listBranches } from '@/features/branch/branch.service'
import { findUserBranchId } from '@/features/user/user.repository'

// Branch lookups the reports share

/** The signed-in user's branch: the reports that aren't branch-wise show only it, as before */
export async function userBranchId(userId: number) {
  const branchId = await findUserBranchId(userId)
  if (branchId === null) throw notFoundError('Your user has no branch set. Ask an administrator to set one on Add User.')
  return branchId
}

/** "Branch: Chikhli", for the downloads of a branch-wise report */
export async function branchSubtitle(branchId: number) {
  const branch = (await listBranches()).find((row) => row.id === branchId)
  if (!branch) throw notFoundError('This branch no longer exists. Please reload the page.')
  return `Branch: ${branch.name}`
}

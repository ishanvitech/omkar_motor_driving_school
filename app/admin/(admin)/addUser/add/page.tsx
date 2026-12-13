import { connection } from 'next/server'
import { listBranches } from '@/features/branch/branch.service'
import { AddUserForm } from './add-user-form'

export default async function AddUserPage() {
  // Read branches on every request, not once at build time
  await connection()
  const branches = await listBranches()

  return (
    <AddUserForm
      branchOptions={branches.map((branch) => ({ label: branch.name, value: String(branch.id) }))}
    />
  )
}

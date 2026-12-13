import { connection } from 'next/server'
import { getCompanyName } from '@/features/company/company.service'
import { branchService } from '@/features/branch/branch.service'
import { BranchesPage } from './branches-page'

export default async function BranchAdminPage() {
  // Read on every request, not once at build time. A failure shows the admin error screen (../error.tsx).
  await connection()
  const [rows, companyName] = await Promise.all([branchService.list(), getCompanyName()])

  return <BranchesPage rows={rows} companyName={companyName} />
}

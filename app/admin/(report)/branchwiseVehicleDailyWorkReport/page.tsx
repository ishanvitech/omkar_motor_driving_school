import { connection } from 'next/server'
import { listBranches } from '@/features/branch/branch.service'
import type { Branch } from '@/features/branch/branch.types'
import { BranchwiseVehicleDailyWorkReportPage } from './branchwise-vehicle-daily-work-report-page'

export default async function Page() {
  // Read on every request, not once at build time
  await connection()

  // The report still opens if the branches can't be loaded; the Branch list explains the problem
  let branches: Branch[] = []
  let branchesError: string | null = null
  try {
    branches = await listBranches()
  } catch (error) {
    console.error('[branchwiseVehicleDailyWorkReport.listBranches]', error)
    branchesError = 'Could not load the branches. Please reload the page.'
  }

  return <BranchwiseVehicleDailyWorkReportPage branches={branches} branchesError={branchesError} />
}

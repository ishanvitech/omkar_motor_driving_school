import { connection } from 'next/server'
import { insuranceCompanyService } from '@/features/insurance-company/insurance-company.service'
import { InsuranceCompaniesPage } from './insurance-companies-page'

export default async function InsuranceCompanyAdminPage() {
  // Read on every request, not once at build time. A failure shows the admin error screen (../error.tsx).
  await connection()
  const rows = await insuranceCompanyService.list()

  return <InsuranceCompaniesPage rows={rows} />
}

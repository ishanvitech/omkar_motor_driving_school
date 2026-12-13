import { connection } from 'next/server'
import { listTypesOfWork } from '@/features/type-of-work/type-of-work.service'
import { TypesOfWorkPage } from './types-of-work-page'

export default async function TypeOfWorkAdminPage() {
  // Read on every request, not once at build time. A failure shows the admin error screen (../error.tsx).
  await connection()
  const rows = await listTypesOfWork()

  return <TypesOfWorkPage rows={rows} />
}

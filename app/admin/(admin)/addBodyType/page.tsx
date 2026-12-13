import { connection } from 'next/server'
import { bodyTypeService } from '@/features/body-type/body-type.service'
import { BodyTypesPage } from './body-types-page'

export default async function BodyTypeAdminPage() {
  // Read on every request, not once at build time. A failure shows the admin error screen (../error.tsx).
  await connection()
  const rows = await bodyTypeService.list()

  return <BodyTypesPage rows={rows} />
}

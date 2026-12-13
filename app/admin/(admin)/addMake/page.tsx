import { connection } from 'next/server'
import { vehicleMakeService } from '@/features/vehicle-make/vehicle-make.service'
import { MakesPage } from './makes-page'

export default async function VehicleMakeAdminPage() {
  // Read on every request, not once at build time. A failure shows the admin error screen (../error.tsx).
  await connection()
  const rows = await vehicleMakeService.list()

  return <MakesPage rows={rows} />
}

import { connection } from 'next/server'
import { vehicleClassService } from '@/features/vehicle-class/vehicle-class.service'
import { ClassesPage } from './classes-page'

export default async function VehicleClassAdminPage() {
  // Read on every request, not once at build time. A failure shows the admin error screen (../error.tsx).
  await connection()
  const rows = await vehicleClassService.list()

  return <ClassesPage rows={rows} />
}

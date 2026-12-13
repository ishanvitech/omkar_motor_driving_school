import { connection } from 'next/server'
import { vehicleModelService } from '@/features/vehicle-model/vehicle-model.service'
import { ModelsPage } from './models-page'

export default async function VehicleModelAdminPage() {
  // Read on every request, not once at build time. A failure shows the admin error screen (../error.tsx).
  await connection()
  const rows = await vehicleModelService.list()

  return <ModelsPage rows={rows} />
}

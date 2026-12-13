import { connection } from 'next/server'
import { VehicleDailyWorkForm } from '../vehicle-daily-work-form'
import { loadVehicleDailyWorkLists } from '../vehicle-daily-work-lists'

export default async function AddVehicleDailyWorkPage() {
  // Read the lists on every request, not once at build time
  await connection()

  return <VehicleDailyWorkForm {...await loadVehicleDailyWorkLists()} />
}

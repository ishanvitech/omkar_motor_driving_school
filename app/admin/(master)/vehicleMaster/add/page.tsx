import { connection } from 'next/server'
import { loadVehicleFormLists } from '../vehicle-form-lists'
import { VehicleMasterForm } from '../vehicle-master-form'

export default async function AddVehiclePage() {
  // Read the lists on every request, not once at build time
  await connection()

  return <VehicleMasterForm {...await loadVehicleFormLists()} />
}

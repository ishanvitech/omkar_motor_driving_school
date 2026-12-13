import { connection } from 'next/server'
import { VEHICLE_PAGE_SIZES } from '@/features/vehicle/vehicle.schema'
import { listVehicles } from '@/features/vehicle/vehicle.service'
import { VehiclesPage } from './vehicles-page'

export default async function VehicleMasterPage() {
  // Read on every request, not once at build time
  await connection()

  // If the first page can't be loaded the page still renders and the table explains the problem
  let firstPage = null
  try {
    firstPage = await listVehicles('', 0, VEHICLE_PAGE_SIZES[0])
  } catch (error) {
    console.error('[vehicleMaster.listVehicles]', error)
  }

  return <VehiclesPage firstPage={firstPage} />
}

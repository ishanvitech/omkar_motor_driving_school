import { connection } from 'next/server'
import { getAdminSession } from '@/lib/auth/session'
import { VEHICLE_WORK_PAGE_SIZES } from '@/features/vehicle-work/vehicle-work.schema'
import { listVehicleWork } from '@/features/vehicle-work/vehicle-work.service'
import type { VehicleWorkPage } from '@/features/vehicle-work/vehicle-work.types'
import { VehicleDailyWorkList } from './vehicle-daily-work-list'

export default async function VehicleDailyWorkPage() {
  // Read on every request, not once at build time
  await connection()

  // If the first page can't be loaded the page still renders and the table explains the problem
  let firstPage: VehicleWorkPage | null = null
  try {
    const session = await getAdminSession()
    if (session) firstPage = await listVehicleWork('', 0, VEHICLE_WORK_PAGE_SIZES[0], session.userId)
  } catch (error) {
    console.error('[vehicleDailyWork.listVehicleWork]', error)
  }

  return <VehicleDailyWorkList firstPage={firstPage} />
}

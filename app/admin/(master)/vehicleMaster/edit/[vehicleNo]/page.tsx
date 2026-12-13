import Link from 'next/link'
import { connection } from 'next/server'
import { getVehicleByStoredNo } from '@/features/vehicle/vehicle.service'
import { AVAILABLE_VEHICLE_FORM_IDS } from '@/features/vehicle-forms/vehicle-forms.registry'
import { loadVehicleFormLists } from '../../vehicle-form-lists'
import { VehicleMasterForm } from '../../vehicle-master-form'

export default async function EditVehiclePage({ params }: { params: Promise<{ vehicleNo: string }> }) {
  // Read on every request, not once at build time
  await connection()

  const vehicleNo = decodeURIComponent((await params).vehicleNo)
  // If the vehicle can't be read, error.tsx explains; a form without its values must not be saved
  const [vehicle, lists] = await Promise.all([getVehicleByStoredNo(vehicleNo), loadVehicleFormLists()])

  if (!vehicle) {
    return (
      <div role="alert" className="mt-6 rounded-2xl bg-background p-8 text-center">
        <h1 className="font-heading text-xl font-bold">Vehicle not found</h1>
        <p className="mt-2 text-sm text-muted-foreground">No saved vehicle has the number {vehicleNo}.</p>
        <Link href="/admin/vehicleMaster" className="mt-5 inline-block text-sm font-medium text-primary hover:underline">
          Back to vehicles
        </Link>
      </div>
    )
  }

  // The key gives another vehicle a fresh form
  return <VehicleMasterForm key={vehicle.vehicleNo} {...lists} vehicle={vehicle} availableFormIds={AVAILABLE_VEHICLE_FORM_IDS} />
}

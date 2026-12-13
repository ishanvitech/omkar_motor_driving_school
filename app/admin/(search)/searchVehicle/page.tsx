import { connection } from 'next/server'
import { listVehicleOwnerFirstNames } from '@/features/vehicle-work/vehicle-work.service'
import { SearchVehicleForm } from './search-vehicle-form'

export default async function SearchVehiclePage() {
  // Read on every request, not once at build time
  await connection()

  // The form still renders if the names can't be loaded; the dropdown explains the problem
  let firstNames: string[] = []
  let firstNamesError: string | null = null
  try {
    firstNames = await listVehicleOwnerFirstNames()
  } catch (error) {
    console.error('[searchVehicle.listVehicleOwnerFirstNames]', error)
    firstNamesError = 'Could not load the owner names. Please reload the page.'
  }

  return <SearchVehicleForm firstNames={firstNames} firstNamesError={firstNamesError} />
}

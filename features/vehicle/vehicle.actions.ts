'use server'

import { actionSuccess, type ActionResult } from '@/lib/actions/action-result'
import { runAction } from '@/lib/actions/run-action'
import { addVehicleSchema, updateVehicleSchema, vehicleListSchema, vehicleLookupSchema, vehicleOwnerSearchSchema } from './vehicle.schema'
import { createVehicle, editVehicle, getVehicle, listVehicles, searchOwners } from './vehicle.service'
import type { VehicleFields, VehicleOwner, VehiclePage, VehicleRecord } from './vehicle.types'

// Server Actions for the Vehicle Master page

/** Loads a saved vehicle by its number; data is null when the number is new */
export async function loadVehicle(input: unknown): Promise<ActionResult<VehicleRecord | null>> {
  return runAction(input, { name: 'vehicle.load', schema: vehicleLookupSchema }, async ({ series, number }) => {
    const vehicle = await getVehicle(series, number)
    return vehicle
      ? actionSuccess(`Vehicle "${vehicle.vehicleNo}" loaded.`, vehicle)
      : actionSuccess(`No saved vehicle has the number ${series}-${number}.`, null)
  })
}

/** Owners of saved vehicles whose name or mobile no. matches what is typed */
export async function searchVehicleOwners(input: unknown): Promise<ActionResult<VehicleOwner[]>> {
  return runAction(input, { name: 'vehicle.searchOwners', schema: vehicleOwnerSearchSchema }, async ({ search }) =>
    actionSuccess('', await searchOwners(search)),
  )
}

/** A page of the vehicles table, when the search or the page changes */
export async function loadVehiclePage(input: unknown): Promise<ActionResult<VehiclePage>> {
  return runAction(input, { name: 'vehicle.list', schema: vehicleListSchema }, async ({ search, pageIndex, pageSize }) =>
    actionSuccess('', await listVehicles(search, pageIndex, pageSize)),
  )
}

/** Adds a new vehicle */
export async function addVehicle(input: unknown): Promise<ActionResult> {
  return runAction(input, { name: 'vehicle.create', schema: addVehicleSchema }, async (values) => {
    const { vehicleNoPrefix, vehicleNo, ...fields } = values
    const saved = await createVehicle(vehicleNoPrefix, vehicleNo, fields as Partial<VehicleFields>)
    return actionSuccess(`Vehicle "${saved}" added successfully.`)
  })
}

/** Saves the changed fields of a vehicle */
export async function updateVehicle(input: unknown): Promise<ActionResult> {
  return runAction(input, { name: 'vehicle.update', schema: updateVehicleSchema(input) }, async (values) => {
    const { storedVehicleNo, ...changes } = values
    await editVehicle(storedVehicleNo, changes as Partial<VehicleFields>)
    return actionSuccess(`Vehicle "${storedVehicleNo}" updated successfully.`)
  })
}

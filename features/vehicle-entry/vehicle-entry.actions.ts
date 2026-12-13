'use server'

import { actionSuccess, type ActionResult } from '@/lib/actions/action-result'
import { runAction } from '@/lib/actions/run-action'
import { vehicleInwardSchema } from './vehicle-entry.schema'
import { enterVehicle, getVehicleInward } from './vehicle-entry.service'
import type { VehicleInward } from './vehicle-entry.types'

// Server Actions for the Vehicle Entry page

const describe = (vehicle: VehicleInward) => vehicle.vehicleNo || `Inward ID ${vehicle.inwardId}`

/** Fills the form after an inward ID is typed */
export async function loadVehicleInward(input: unknown): Promise<ActionResult<VehicleInward>> {
  return runAction(input, { name: 'vehicleEntry.load', schema: vehicleInwardSchema }, async ({ inwardId }) => {
    const vehicle = await getVehicleInward(inwardId)
    const status = vehicle.issued ? 'already issued' : vehicle.entered ? 'already entered' : 'ready to enter'
    return actionSuccess(`${describe(vehicle)}: ${status}.`, vehicle)
  })
}

/** The Collect button */
export async function saveVehicleEntry(input: unknown): Promise<ActionResult<VehicleInward>> {
  return runAction(input, { name: 'vehicleEntry.enter', schema: vehicleInwardSchema }, async ({ inwardId }) => {
    const vehicle = await enterVehicle(inwardId)
    return actionSuccess(`${describe(vehicle)} entered successfully.`, vehicle)
  })
}

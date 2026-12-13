'use server'

import { actionSuccess, type ActionResult } from '@/lib/actions/action-result'
import { runAction } from '@/lib/actions/run-action'
import type { VehicleInward } from '@/features/vehicle-entry/vehicle-entry.types'
import { issueVehicleSchema } from './vehicle-issue.schema'
import { issueVehicle } from './vehicle-issue.service'

// Server Actions for the Vehicle Issue page. The vehicle is loaded with Vehicle Entry's
// loadVehicleInward, since both pages show the same details.

export async function saveVehicleIssue(input: unknown): Promise<ActionResult<VehicleInward>> {
  return runAction(input, { name: 'vehicleIssue.issue', schema: issueVehicleSchema }, async (values) => {
    const vehicle = await issueVehicle(values)
    return actionSuccess(`${vehicle.vehicleNo || `Inward ID ${vehicle.inwardId}`} issued to ${vehicle.issuedTo}.`, vehicle)
  })
}

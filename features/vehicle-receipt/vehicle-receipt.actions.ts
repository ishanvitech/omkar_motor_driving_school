'use server'

import { actionFailure, actionSuccess, MESSAGES, type ActionResult } from '@/lib/actions/action-result'
import { runAction } from '@/lib/actions/run-action'
import { getAdminSession } from '@/lib/auth/session'
import { vehicleInwardSchema } from '@/features/vehicle-entry/vehicle-entry.schema'
import { getVehicleInward } from '@/features/vehicle-entry/vehicle-entry.service'
import type { VehicleInward } from '@/features/vehicle-entry/vehicle-entry.types'
import { createVehicleReceiptSchema } from './vehicle-receipt.schema'
import { createVehicleReceipt } from './vehicle-receipt.service'

// Server Actions for the Receipt From Vehicle page

const describe = (vehicle: VehicleInward) => vehicle.vehicleNo || vehicle.name || `Inward ID ${vehicle.inwardId}`

/** Fills the form after an inward ID is typed */
export async function loadVehicleAccount(input: unknown): Promise<ActionResult<VehicleInward>> {
  return runAction(input, { name: 'vehicleReceipt.load', schema: vehicleInwardSchema }, async ({ inwardId }) => {
    const vehicle = await getVehicleInward(inwardId)
    const message =
      vehicle.balanceAmount > 0
        ? `${describe(vehicle)}: balance ${vehicle.balanceAmount}.`
        : `${describe(vehicle)}: fees are fully paid.`
    return actionSuccess(message, vehicle)
  })
}

/** Saves a receipt; the signed-in user is recorded as the one who received the money */
export async function saveVehicleReceipt(input: unknown): Promise<ActionResult<VehicleInward>> {
  return runAction(input, { name: 'vehicleReceipt.create', schema: createVehicleReceiptSchema }, async (values) => {
    const session = await getAdminSession()
    if (!session) return actionFailure('UNAUTHORIZED', MESSAGES.unauthorized)
    const vehicle = await createVehicleReceipt(values, session.userId)
    return actionSuccess(
      `Receipt of ${values.paidAmount} saved for ${describe(vehicle)}. Balance now ${vehicle.balanceAmount}.`,
      vehicle,
    )
  })
}

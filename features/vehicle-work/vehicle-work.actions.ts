'use server'

import { actionFailure, actionSuccess, MESSAGES, type ActionResult } from '@/lib/actions/action-result'
import { runAction } from '@/lib/actions/run-action'
import { getAdminSession } from '@/lib/auth/session'
import { SEARCH_LIMIT } from './vehicle-work.repository'
import {
  lastVehicleOwnerSchema,
  saveVehicleWorkSchema,
  searchVehicleWorkSchema,
  updateVehicleWorkSchema,
  vehicleOwnerNameOptionsSchema,
  vehicleWorkListSchema,
} from './vehicle-work.schema'
import {
  createVehicleWork,
  editVehicleWork,
  findVehicleWork,
  getLastVehicleOwner,
  getVehicleOwnerNameOptions,
  listVehicleWork,
} from './vehicle-work.service'
import type {
  LastVehicleOwner,
  VehicleOwnerNameOptions,
  VehicleSearchResults,
  VehicleWorkEntry,
  VehicleWorkPage,
} from './vehicle-work.types'

// Server Actions for the Vehicle Daily Work page

/** Saves a new entry; the signed-in user is recorded as the one who registered it */
export async function saveVehicleWork(input: unknown): Promise<ActionResult<VehicleWorkEntry>> {
  return runAction(input, { name: 'vehicleWork.create', schema: saveVehicleWorkSchema }, async (values) => {
    const session = await getAdminSession()
    if (!session) return actionFailure('UNAUTHORIZED', MESSAGES.unauthorized)
    const entry = await createVehicleWork(values, session.userId)
    return actionSuccess(`Vehicle entry for "${entry.vehicleNo}" saved with inward ID ${entry.inwardId}.`, entry)
  })
}

export async function updateVehicleWork(input: unknown): Promise<ActionResult<VehicleWorkEntry>> {
  return runAction(input, { name: 'vehicleWork.update', schema: updateVehicleWorkSchema }, async (values) => {
    const session = await getAdminSession()
    if (!session) return actionFailure('UNAUTHORIZED', MESSAGES.unauthorized)
    const entry = await editVehicleWork(values, session.userId)
    return actionSuccess(`Vehicle entry ${entry.inwardId} for "${entry.vehicleNo}" updated successfully.`, entry)
  })
}

/** The owner's details from the vehicle's latest entry; data is null when it has none */
export async function loadLastVehicleOwner(input: unknown): Promise<ActionResult<LastVehicleOwner | null>> {
  return runAction(input, { name: 'vehicleWork.lastOwner', schema: lastVehicleOwnerSchema }, async ({ vehicleNo }) =>
    actionSuccess('', await getLastVehicleOwner(vehicleNo)),
  )
}

/** A page of the entries table for the signed-in user's branch, when the search or the page changes */
export async function loadVehicleWorkPage(input: unknown): Promise<ActionResult<VehicleWorkPage>> {
  return runAction(
    input,
    { name: 'vehicleWork.list', schema: vehicleWorkListSchema },
    async ({ search, pageIndex, pageSize }) => {
      const session = await getAdminSession()
      if (!session) return actionFailure('UNAUTHORIZED', MESSAGES.unauthorized)
      return actionSuccess('', await listVehicleWork(search, pageIndex, pageSize, session.userId))
    },
  )
}

// Server Actions for the Search Vehicle page

/** Fills the Middle / Last name dropdowns after a first (or middle) name is chosen */
export async function loadVehicleOwnerNameOptions(input: unknown): Promise<ActionResult<VehicleOwnerNameOptions>> {
  return runAction(
    input,
    { name: 'vehicleWork.nameOptions', schema: vehicleOwnerNameOptionsSchema },
    async ({ firstName, middleName }) => actionSuccess('', await getVehicleOwnerNameOptions(firstName, middleName)),
  )
}

export async function searchVehicles(input: unknown): Promise<ActionResult<VehicleSearchResults>> {
  return runAction(input, { name: 'vehicleWork.search', schema: searchVehicleWorkSchema }, async (filters) => {
    const results = await findVehicleWork(filters)
    const count = results.entries.length + results.vehicles.length
    const message =
      count === 0
        ? 'No vehicles match your search.'
        : count >= SEARCH_LIMIT
          ? `Showing the first ${SEARCH_LIMIT} results. Add more details to narrow the search.`
          : `${count} result${count === 1 ? '' : 's'} found.`
    return actionSuccess(message, results)
  })
}

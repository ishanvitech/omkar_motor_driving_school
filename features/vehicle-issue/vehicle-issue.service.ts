import 'server-only'
import dayjs from 'dayjs'
import { AppError, conflictError } from '@/lib/actions/app-error'
import { MESSAGES } from '@/lib/actions/action-result'
import { transaction } from '@/lib/db/query'
import { markVehicleIssued } from '@/features/vehicle-entry/vehicle-entry.repository'
import { getVehicleInward } from '@/features/vehicle-entry/vehicle-entry.service'
import type { VehicleInward } from '@/features/vehicle-entry/vehicle-entry.types'
import type { IssueVehicleInput } from './vehicle-issue.schema'

// Vehicle Issue: the papers for a vehicle's work are handed back. The old page had no code behind its
// button; this uses the old CommonDataBL.IssueVehicleDoc (Isissued = 'Y', Issuedto, Issueddate),
// once the work is entered on Vehicle Entry and only once.

const describe = (vehicle: VehicleInward) => vehicle.vehicleNo || `Inward ID ${vehicle.inwardId}`

export async function issueVehicle(input: IssueVehicleInput): Promise<VehicleInward> {
  return transaction(async (db) => {
    const vehicle = await getVehicleInward(input.inwardId, db, true)
    if (vehicle.issued) {
      const to = vehicle.issuedTo ? ` to ${vehicle.issuedTo}` : ''
      const on = vehicle.issuedOn ? ` on ${dayjs(vehicle.issuedOn).format('DD/MM/YYYY')}` : ''
      throw conflictError(`${describe(vehicle)} was already issued${to}${on}.`)
    }
    if (!vehicle.entered) {
      throw conflictError(`${describe(vehicle)} is not entered yet. Enter it on Vehicle Entry first.`)
    }
    if (vehicle.dateOfWork && dayjs(input.issuedOn).isBefore(vehicle.dateOfWork, 'day')) {
      throw new AppError('VALIDATION', MESSAGES.validation, {
        issuedOn: `Date cannot be before the date of work (${dayjs(vehicle.dateOfWork).format('DD/MM/YYYY')}).`,
      })
    }
    await markVehicleIssued(input.inwardId, input.issuedTo, input.issuedOn, db)
    return { ...vehicle, issued: true, issuedTo: input.issuedTo, issuedOn: input.issuedOn }
  })
}

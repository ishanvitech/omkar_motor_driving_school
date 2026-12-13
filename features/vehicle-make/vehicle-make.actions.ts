'use server'

import {
  createNamedRecord,
  deleteNamedRecord,
  updateNamedRecord,
  type NamedMasterActionConfig,
} from '@/lib/masters/named-master.actions'
import { createVehicleMakeSchema, updateVehicleMakeSchema } from './vehicle-make.schema'
import { vehicleMakeService } from './vehicle-make.service'

// Server Actions for the Make admin page

const config: NamedMasterActionConfig = {
  name: 'vehicleMake',
  label: 'Make',
  createSchema: createVehicleMakeSchema,
  updateSchema: updateVehicleMakeSchema,
  service: vehicleMakeService,
}

export async function addVehicleMake(input: unknown) {
  return createNamedRecord(input, config)
}

export async function updateVehicleMake(input: unknown) {
  return updateNamedRecord(input, config)
}

export async function deleteVehicleMake(input: unknown) {
  return deleteNamedRecord(input, config)
}

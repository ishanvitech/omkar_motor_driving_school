'use server'

import {
  createNamedRecord,
  deleteNamedRecord,
  updateNamedRecord,
  type NamedMasterActionConfig,
} from '@/lib/masters/named-master.actions'
import { createVehicleClassSchema, updateVehicleClassSchema } from './vehicle-class.schema'
import { vehicleClassService } from './vehicle-class.service'

// Server Actions for the Class admin page

const config: NamedMasterActionConfig = {
  name: 'vehicleClass',
  label: 'Class',
  createSchema: createVehicleClassSchema,
  updateSchema: updateVehicleClassSchema,
  service: vehicleClassService,
}

export async function addVehicleClass(input: unknown) {
  return createNamedRecord(input, config)
}

export async function updateVehicleClass(input: unknown) {
  return updateNamedRecord(input, config)
}

export async function deleteVehicleClass(input: unknown) {
  return deleteNamedRecord(input, config)
}

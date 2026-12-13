'use server'

import {
  createNamedRecord,
  deleteNamedRecord,
  updateNamedRecord,
  type NamedMasterActionConfig,
} from '@/lib/masters/named-master.actions'
import { createVehicleModelSchema, updateVehicleModelSchema } from './vehicle-model.schema'
import { vehicleModelService } from './vehicle-model.service'

// Server Actions for the Model admin page

const config: NamedMasterActionConfig = {
  name: 'vehicleModel',
  label: 'Model',
  createSchema: createVehicleModelSchema,
  updateSchema: updateVehicleModelSchema,
  service: vehicleModelService,
}

export async function addVehicleModel(input: unknown) {
  return createNamedRecord(input, config)
}

export async function updateVehicleModel(input: unknown) {
  return updateNamedRecord(input, config)
}

export async function deleteVehicleModel(input: unknown) {
  return deleteNamedRecord(input, config)
}

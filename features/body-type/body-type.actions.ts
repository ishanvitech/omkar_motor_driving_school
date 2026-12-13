'use server'

import {
  createNamedRecord,
  deleteNamedRecord,
  updateNamedRecord,
  type NamedMasterActionConfig,
} from '@/lib/masters/named-master.actions'
import { createBodyTypeSchema, updateBodyTypeSchema } from './body-type.schema'
import { bodyTypeService } from './body-type.service'

// Server Actions for the Body type admin page

const config: NamedMasterActionConfig = {
  name: 'bodyType',
  label: 'Body type',
  createSchema: createBodyTypeSchema,
  updateSchema: updateBodyTypeSchema,
  service: bodyTypeService,
}

export async function addBodyType(input: unknown) {
  return createNamedRecord(input, config)
}

export async function updateBodyType(input: unknown) {
  return updateNamedRecord(input, config)
}

export async function deleteBodyType(input: unknown) {
  return deleteNamedRecord(input, config)
}

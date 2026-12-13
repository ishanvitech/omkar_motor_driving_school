import 'server-only'
import type * as yup from 'yup'
import { actionSuccess, type ActionResult } from '@/lib/actions/action-result'
import { runAction } from '@/lib/actions/run-action'
import type { NamedRecord } from './named-master.repository'
import { deleteRecordSchema } from './named-master.schema'
import type { namedMasterService } from './named-master.service'

// Bodies of the add / edit / delete Server Actions every "id + name" master exposes.
// Each feature's *.actions.ts ('use server') wraps these in its own exported functions.

export interface NamedMasterActionConfig {
  /** Prefix for server logs, e.g. 'vehicleMake' */
  name: string
  /** "Make", "Branch"… — used in success messages */
  label: string
  createSchema: yup.AnyObjectSchema
  updateSchema: yup.AnyObjectSchema
  service: ReturnType<typeof namedMasterService>
}

export function createNamedRecord(input: unknown, config: NamedMasterActionConfig): Promise<ActionResult<NamedRecord>> {
  return runAction(input, { name: `${config.name}.create`, schema: config.createSchema }, async ({ name }) => {
    const record = await config.service.create(name)
    return actionSuccess(`${config.label} "${record.name}" added successfully.`, record)
  })
}

export function updateNamedRecord(input: unknown, config: NamedMasterActionConfig): Promise<ActionResult<NamedRecord>> {
  return runAction(input, { name: `${config.name}.update`, schema: config.updateSchema }, async ({ id, name }) => {
    const record = await config.service.update(id, name)
    return actionSuccess(`${config.label} "${record.name}" updated successfully.`, record)
  })
}

export function deleteNamedRecord(input: unknown, config: NamedMasterActionConfig): Promise<ActionResult<NamedRecord>> {
  return runAction(input, { name: `${config.name}.delete`, schema: deleteRecordSchema }, async ({ id }) => {
    const record = await config.service.remove(id)
    return actionSuccess(`${config.label} "${record.name}" deleted successfully.`, record)
  })
}

'use server'

import { actionSuccess, type ActionResult } from '@/lib/actions/action-result'
import { runAction } from '@/lib/actions/run-action'
import { deleteRecordSchema } from '@/lib/masters/named-master.schema'
import { createTypeOfWorkSchema, updateTypeOfWorkSchema } from './type-of-work.schema'
import { createTypeOfWork, editTypeOfWork, removeTypeOfWork } from './type-of-work.service'
import type { TypeOfWork } from './type-of-work.types'

// Server Actions for the Type Of Work admin page

const describe = (work: TypeOfWork) => `"${work.name}" (${work.workOf}, ₹${work.fees.toLocaleString('en-IN')})`

export async function addTypeOfWork(input: unknown): Promise<ActionResult<TypeOfWork>> {
  return runAction(
    input,
    { name: 'typeOfWork.create', schema: createTypeOfWorkSchema },
    async ({ workName, fees, workOf }) => {
      const work = await createTypeOfWork({ name: workName, fees, workOf })
      return actionSuccess(`Type of work ${describe(work)} added successfully.`, work)
    },
  )
}

export async function updateTypeOfWork(input: unknown): Promise<ActionResult<TypeOfWork>> {
  return runAction(
    input,
    { name: 'typeOfWork.update', schema: updateTypeOfWorkSchema },
    async ({ id, workName, fees, workOf }) => {
      const work = await editTypeOfWork(id, { name: workName, fees, workOf })
      return actionSuccess(`Type of work ${describe(work)} updated successfully.`, work)
    },
  )
}

export async function deleteTypeOfWork(input: unknown): Promise<ActionResult<TypeOfWork>> {
  return runAction(input, { name: 'typeOfWork.delete', schema: deleteRecordSchema }, async ({ id }) => {
    const work = await removeTypeOfWork(id)
    return actionSuccess(`Type of work "${work.name}" deleted successfully.`, work)
  })
}

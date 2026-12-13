import 'server-only'
import { AppError, conflictError, notFoundError } from '@/lib/actions/app-error'
import { transaction, type Db } from '@/lib/db/query'
import { describeCounts } from '@/lib/masters/describe-counts'
import type { WorkOf } from './type-of-work.constants'
import {
  countTypeOfWorkReferences,
  deleteTypeOfWork,
  findTypeOfWorkById,
  findTypeOfWorkByName,
  findTypesOfWork,
  insertTypeOfWork,
  lockNextTypeOfWorkId,
  updateTypeOfWork,
} from './type-of-work.repository'
import type { TypeOfWork } from './type-of-work.types'

// Business rules for types of work. Throws AppError for expected failures (shown to the user).
// A name must be unique within its category; the same name may exist once for students and
// once for vehicles, since fees for the two are set separately.

export function listTypesOfWork(workOf?: WorkOf) {
  return findTypesOfWork(workOf)
}

interface TypeOfWorkInput {
  name: string
  fees: number
  workOf: WorkOf
}

async function rejectDuplicate({ name, workOf }: TypeOfWorkInput, excludeId: number | null, db: Db) {
  const existing = await findTypeOfWorkByName(name, workOf, excludeId, db)
  if (existing) {
    // Show the name as stored, which may differ in case from what was typed
    throw conflictError(`Type of work "${existing.name}" already exists for ${workOf.toLowerCase()}s.`, {
      workName: `This type of work already exists for ${workOf.toLowerCase()}s.`,
    })
  }
}

const missing = () =>
  notFoundError('This type of work no longer exists. It may have been deleted by someone else; the list has been refreshed.')

export function createTypeOfWork(input: TypeOfWorkInput): Promise<TypeOfWork> {
  return transaction(async (db) => {
    // Lock first, then check for duplicates, so two saves of the same name can't both pass
    const id = await lockNextTypeOfWorkId(db)
    await rejectDuplicate(input, null, db)
    const work = { id, ...input }
    await insertTypeOfWork(work, db)
    return work
  })
}

/**
 * Changing fees affects only new entries: existing student transactions and cash entries keep
 * the amounts they were saved with.
 */
export function editTypeOfWork(id: number, input: TypeOfWorkInput): Promise<TypeOfWork> {
  return transaction(async (db) => {
    await lockNextTypeOfWorkId(db)
    if (!(await findTypeOfWorkById(id, db))) throw missing()
    await rejectDuplicate(input, id, db)
    const work = { id, ...input }
    await updateTypeOfWork(work, db)
    return work
  })
}

/** Refused while student transactions point at it by id; they would be left pointing at nothing */
export function removeTypeOfWork(id: number): Promise<TypeOfWork> {
  return transaction(async (db) => {
    await lockNextTypeOfWorkId(db)
    const current = await findTypeOfWorkById(id, db)
    if (!current) throw missing()

    const uses = await countTypeOfWorkReferences(id, db)
    if (uses > 0) {
      const [usedBy] = describeCounts([{ noun: 'student transaction', count: uses }])
      throw new AppError('CONFLICT', `Type of work "${current.name}" can't be deleted because it is used by ${usedBy}.`)
    }

    await deleteTypeOfWork(id, db)
    return current
  })
}

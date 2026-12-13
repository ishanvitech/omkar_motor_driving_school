import 'server-only'
import { AppError, conflictError, notFoundError } from '@/lib/actions/app-error'
import { transaction, type Db } from '@/lib/db/query'
import type { NamedMasterRepository, NamedRecord } from './named-master.repository'

// Add / edit / delete rules shared by every "id + name" master. Throws AppError for expected
// failures, which runAction turns into the message the user sees.

export interface NamedMasterRules {
  /** "Make", "Branch"… — used in messages */
  label: string
  /** The form field the name comes from, so duplicate errors highlight it */
  field: string
  /**
   * Records in other tables that point at this one by id. When any exist, delete is refused,
   * because those records would be left pointing at nothing. Return e.g. ["4,699 students"].
   */
  findUsages?: (id: number, db: Db) => Promise<string[]>
}

export function namedMasterService(repository: NamedMasterRepository, { label, field, findUsages }: NamedMasterRules) {
  const lower = label.toLowerCase()

  async function rejectDuplicate(name: string, excludeId: number | null, db: Db) {
    const existing = await repository.findByName(name, excludeId, db)
    if (existing) {
      // The stored name, which may differ in case from what was typed
      throw conflictError(`${label} "${existing.name}" already exists.`, {
        [field]: `This ${lower} already exists.`,
      })
    }
  }

  const missing = () =>
    notFoundError(`This ${lower} no longer exists. It may have been deleted by someone else; the list has been refreshed.`)

  return {
    list: () => repository.findAll(),

    create(name: string): Promise<NamedRecord> {
      return transaction(async (db) => {
        // Lock first, then check for duplicates, so two saves of the same name can't both pass
        const id = await repository.lockNextId(db)
        await rejectDuplicate(name, null, db)
        const record = { id, name }
        await repository.insert(record, db)
        return record
      })
    },

    update(id: number, name: string): Promise<NamedRecord> {
      return transaction(async (db) => {
        await repository.lockNextId(db)
        const current = await repository.findById(id, db)
        if (!current) throw missing()
        await rejectDuplicate(name, id, db)
        await repository.update({ id, name }, db)
        return { id, name }
      })
    },

    remove(id: number): Promise<NamedRecord> {
      return transaction(async (db) => {
        await repository.lockNextId(db)
        const current = await repository.findById(id, db)
        if (!current) throw missing()

        const usages = findUsages ? await findUsages(id, db) : []
        if (usages.length) {
          throw new AppError(
            'CONFLICT',
            `${label} "${current.name}" can't be deleted because it is used by ${usages.join(', ')}.`,
          )
        }

        await repository.remove(id, db)
        return current
      })
    },
  }
}

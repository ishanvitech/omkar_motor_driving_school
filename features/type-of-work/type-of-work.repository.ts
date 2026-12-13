import 'server-only'
import { execute, query, queryOne, type Db } from '@/lib/db/query'
import { WORK_OF_CODES, workOfFromCode, type WorkOf } from './type-of-work.constants'
import type { TypeOfWork } from './type-of-work.types'

// SQL for the `typeofwork` table. No business rules here — see type-of-work.service.ts.

interface TypeOfWorkRow {
  id: number
  name: string
  /** DECIMAL comes back from mysql2 as a string, e.g. '730.00' */
  fees: string
  workOfCode: number | null
}

const SELECT_TYPE_OF_WORK =
  'SELECT Id AS id, TRIM(TypeOfWork) AS name, Fees AS fees, StudentORVehicle AS workOfCode FROM typeofwork'

const toTypeOfWork = (row: TypeOfWorkRow): TypeOfWork => ({
  id: row.id,
  name: row.name,
  fees: Number(row.fees),
  workOf: workOfFromCode(row.workOfCode),
})

export async function findTypesOfWork(workOf?: WorkOf, db?: Db) {
  const rows = workOf
    ? await query<TypeOfWorkRow>(
        `${SELECT_TYPE_OF_WORK} WHERE StudentORVehicle = ? ORDER BY TypeOfWork`,
        [WORK_OF_CODES[workOf]],
        db,
      )
    : await query<TypeOfWorkRow>(`${SELECT_TYPE_OF_WORK} ORDER BY TypeOfWork`, [], db)
  return rows.map(toTypeOfWork)
}

/**
 * Same name for the same Student/Vehicle category. Case-insensitive (utf8mb4_0900_ai_ci) and
 * spaces in the stored value are normalised like the form's input ("TAXI  BADGE", "TAX ").
 */
export async function findTypeOfWorkByName(name: string, workOf: WorkOf, excludeId: number | null, db?: Db) {
  const row = await queryOne<TypeOfWorkRow>(
    `${SELECT_TYPE_OF_WORK} WHERE REGEXP_REPLACE(TRIM(TypeOfWork), ' +', ' ') = ? AND StudentORVehicle = ?${
      excludeId === null ? '' : ' AND Id <> ?'
    } LIMIT 1`,
    [name, WORK_OF_CODES[workOf], ...(excludeId === null ? [] : [excludeId])],
    db,
  )
  return row ? toTypeOfWork(row) : null
}

export async function findTypeOfWorkById(id: number, db?: Db) {
  const row = await queryOne<TypeOfWorkRow>(`${SELECT_TYPE_OF_WORK} WHERE Id = ? LIMIT 1`, [id], db)
  return row ? toTypeOfWork(row) : null
}

/** Student transactions store the type of work by Id (cashinward stores the name as text) */
export async function countTypeOfWorkReferences(id: number, db?: Db) {
  const row = await queryOne<{ n: number }>('SELECT COUNT(*) AS n FROM studenttransaction WHERE Typeofwork = ?', [id], db)
  return Number(row?.n ?? 0)
}

/**
 * The next free Id. Id is the primary key but not AUTO_INCREMENT, so ids are MAX + 1.
 * FOR UPDATE locks the rows it reads, so call this inside a transaction:
 * a second save waits until the first one commits instead of getting the same id.
 */
export async function lockNextTypeOfWorkId(db: Db) {
  const row = await queryOne<{ nextId: number }>(
    'SELECT COALESCE(MAX(Id), 0) + 1 AS nextId FROM typeofwork FOR UPDATE',
    [],
    db,
  )
  return Number(row?.nextId ?? 1)
}

export async function insertTypeOfWork(work: TypeOfWork & { workOf: WorkOf }, db?: Db) {
  await execute(
    'INSERT INTO typeofwork (Id, TypeOfWork, Fees, StudentORVehicle) VALUES (?, ?, ?, ?)',
    // Fees as a fixed 2-decimal string so the DECIMAL column stores exactly what was entered
    [work.id, work.name, work.fees.toFixed(2), WORK_OF_CODES[work.workOf]],
    db,
  )
}

/** Returns the number of rows changed (0 when the id no longer exists) */
export async function updateTypeOfWork(work: TypeOfWork & { workOf: WorkOf }, db?: Db) {
  const result = await execute(
    'UPDATE typeofwork SET TypeOfWork = ?, Fees = ?, StudentORVehicle = ? WHERE Id = ?',
    [work.name, work.fees.toFixed(2), WORK_OF_CODES[work.workOf], work.id],
    db,
  )
  return result.affectedRows
}

/** Returns the number of rows deleted (0 when the id no longer exists) */
export async function deleteTypeOfWork(id: number, db?: Db) {
  const result = await execute('DELETE FROM typeofwork WHERE Id = ?', [id], db)
  return result.affectedRows
}

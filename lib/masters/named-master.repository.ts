import 'server-only'
import { execute, query, queryOne, type Db } from '@/lib/db/query'

// SQL for the legacy "id + name" master tables (mastermake, mastermodel, branch, …).
// They share one shape but differ in table/column names, and none has AUTO_INCREMENT.
// Each feature's repository configures this once with its table; table and column names come
// from that fixed config, never from user input.

export interface NamedRecord {
  id: number
  name: string
}

export interface NamedMasterTable {
  table: string
  idColumn: string
  nameColumn: string
  /** A fixed column every row must match, e.g. branch.companyID = 1 */
  scope?: { column: string; value: number }
}

export function namedMasterRepository({ table, idColumn, nameColumn, scope }: NamedMasterTable) {
  const select = `SELECT ${idColumn} AS id, TRIM(${nameColumn}) AS name FROM ${table}`
  const scopeSql = scope ? ` AND ${scope.column} = ?` : ''
  const scopeParams = scope ? [scope.value] : []
  // Spaces in stored values are normalised the way the forms normalise input,
  // because legacy rows contain stray and doubled spaces ("TATA SK  1613 TC")
  const normalisedName = `REGEXP_REPLACE(TRIM(${nameColumn}), ' +', ' ')`

  return {
    findAll(db?: Db) {
      return query<NamedRecord>(
        `${select} WHERE ${nameColumn} IS NOT NULL AND TRIM(${nameColumn}) <> ''${scopeSql} ORDER BY ${nameColumn}`,
        scopeParams,
        db,
      )
    },

    findById(id: number, db?: Db) {
      return queryOne<NamedRecord>(`${select} WHERE ${idColumn} = ?${scopeSql} LIMIT 1`, [id, ...scopeParams], db)
    },

    /** Case-insensitive (utf8mb4_0900_ai_ci). `excludeId` skips the row being edited. */
    findByName(name: string, excludeId: number | null, db?: Db) {
      return queryOne<NamedRecord>(
        `${select} WHERE ${normalisedName} = ?${scopeSql}${excludeId === null ? '' : ` AND ${idColumn} <> ?`} LIMIT 1`,
        [name, ...scopeParams, ...(excludeId === null ? [] : [excludeId])],
        db,
      )
    },

    /**
     * Next free id (MAX + 1). FOR UPDATE locks the rows it reads, so inside a transaction this
     * also serialises concurrent adds/edits: the duplicate check that follows can't race.
     */
    async lockNextId(db: Db) {
      const row = await queryOne<{ nextId: number }>(
        `SELECT COALESCE(MAX(${idColumn}), 0) + 1 AS nextId FROM ${table} FOR UPDATE`,
        [],
        db,
      )
      return Number(row?.nextId ?? 1)
    },

    async insert(record: NamedRecord, db?: Db) {
      await execute(
        scope
          ? `INSERT INTO ${table} (${idColumn}, ${nameColumn}, ${scope.column}) VALUES (?, ?, ?)`
          : `INSERT INTO ${table} (${idColumn}, ${nameColumn}) VALUES (?, ?)`,
        [record.id, record.name, ...scopeParams],
        db,
      )
    },

    /** Returns the number of rows changed (0 when the id no longer exists) */
    async update(record: NamedRecord, db?: Db) {
      const result = await execute(
        `UPDATE ${table} SET ${nameColumn} = ? WHERE ${idColumn} = ?${scopeSql}`,
        [record.name, record.id, ...scopeParams],
        db,
      )
      return result.affectedRows
    },

    /** Returns the number of rows deleted (0 when the id no longer exists) */
    async remove(id: number, db?: Db) {
      const result = await execute(`DELETE FROM ${table} WHERE ${idColumn} = ?${scopeSql}`, [id, ...scopeParams], db)
      return result.affectedRows
    },
  }
}

export type NamedMasterRepository = ReturnType<typeof namedMasterRepository>

import 'server-only'
import { execute, query, queryOne, type Db } from '@/lib/db/query'
import type { CashParty } from './cash-party.types'

// SQL for the `cashfrommaster` table. No business rules here — see cash-party.service.ts.

const SELECT_CASH_PARTY = 'SELECT id, TRIM(cashreceivedfrom) AS name FROM cashfrommaster'

export function findCashParties(db?: Db) {
  return query<CashParty>(
    `${SELECT_CASH_PARTY} WHERE cashreceivedfrom IS NOT NULL AND TRIM(cashreceivedfrom) <> '' ORDER BY cashreceivedfrom`,
    [],
    db,
  )
}

export function findCashPartyById(id: number, db?: Db) {
  return queryOne<CashParty>(`${SELECT_CASH_PARTY} WHERE id = ? LIMIT 1`, [id], db)
}

/**
 * Case-insensitive (utf8mb4_0900_ai_ci collation). Spaces in the stored value are normalised the
 * same way the form normalises input, so stray or doubled spaces don't hide a duplicate.
 */
export function findCashPartyByName(name: string, db?: Db) {
  return queryOne<CashParty>(
    `${SELECT_CASH_PARTY} WHERE REGEXP_REPLACE(TRIM(cashreceivedfrom), ' +', ' ') = ? LIMIT 1`,
    [name],
    db,
  )
}

/**
 * The next free id. `id` is the primary key but not AUTO_INCREMENT, so ids are MAX + 1.
 * FOR UPDATE locks the rows it reads, so call this inside a transaction:
 * a second save waits until the first one commits instead of getting the same id.
 */
export async function lockNextCashPartyId(db: Db) {
  const row = await queryOne<{ nextId: number }>(
    'SELECT COALESCE(MAX(id), 0) + 1 AS nextId FROM cashfrommaster FOR UPDATE',
    [],
    db,
  )
  return Number(row?.nextId ?? 1)
}

export async function insertCashParty(party: CashParty, db?: Db) {
  await execute('INSERT INTO cashfrommaster (id, cashreceivedfrom) VALUES (?, ?)', [party.id, party.name], db)
}

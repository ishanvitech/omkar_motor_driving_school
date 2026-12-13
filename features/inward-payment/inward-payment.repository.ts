import 'server-only'
import { execute, query, queryOne, type Db } from '@/lib/db/query'

// SQL for `inwarddetails`: the payments against a `cashinward` entry (student or vehicle), one row per
// payment, linked by InwardID. No AUTO_INCREMENT or keys, so ids are MAX + 1 under a lock.
// Used by Vehicle Daily Work (the payment taken with the entry) and Receipt From Student (later payments).

/** The next free InwardDetailsID. Call inside a transaction; the lock holds until it ends. */
export async function lockNextPaymentId(db: Db) {
  const row = await queryOne<{ nextId: number }>(
    'SELECT COALESCE(MAX(InwardDetailsID), 0) + 1 AS nextId FROM inwarddetails FOR UPDATE',
    [],
    db,
  )
  return Number(row?.nextId ?? 1)
}

/** The entry's payments, oldest first. `lock` holds them until the transaction ends. */
export function findPayments(inwardId: number, db?: Db, lock = false) {
  // receivedOn is 'YYYY-MM-DD', or null when the date is missing
  return query<{ id: number; amount: string | null; receivedOn: string | null }>(
    `SELECT InwardDetailsID AS id, PaidAmount AS amount, DATE_FORMAT(RecievedOn, '%Y-%m-%d') AS receivedOn FROM inwarddetails
     WHERE InwardID = ? ORDER BY InwardDetailsID${lock ? ' FOR UPDATE' : ''}`,
    [inwardId],
    db,
  )
}

export function insertPayment(
  payment: { id: number; inwardId: number; amount: number; receivedOn: string; receivedBy: number; branchId: number | null },
  db: Db,
) {
  return execute(
    `INSERT INTO inwarddetails (InwardDetailsID, InwardID, PaidAmount, RecievedOn, RecievedBy, Comments, RecievedBranch)
     VALUES (?, ?, ?, ?, ?, '', ?)`,
    [payment.id, payment.inwardId, payment.amount, payment.receivedOn, payment.receivedBy, payment.branchId],
    db,
  )
}

export function updatePaymentAmount(paymentId: number, inwardId: number, amount: number, db: Db) {
  return execute(
    'UPDATE inwarddetails SET PaidAmount = ? WHERE InwardDetailsID = ? AND InwardID = ?',
    [amount, paymentId, inwardId],
    db,
  )
}

export function deletePayment(paymentId: number, inwardId: number, db: Db) {
  return execute('DELETE FROM inwarddetails WHERE InwardDetailsID = ? AND InwardID = ?', [paymentId, inwardId], db)
}

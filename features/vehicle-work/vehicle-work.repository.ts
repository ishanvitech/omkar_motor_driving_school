import 'server-only'
import { execute, query, queryOne, type Db } from '@/lib/db/query'
import type { VehicleWorkListRow, VehicleWorkResult } from './vehicle-work.types'

// SQL for vehicle work entries: `cashinward` rows with IsStudentOrVehicle = 2.
// (vehicalmaster can't be used: every row there has InwardID = 1 and it has no date or type of work.)
//
// Names and vehicle numbers were typed by hand, so the same value appears as "BAJIRAO ", "Bajirao",
// "MH-14 BJ-2834" / "mh14bj2834"… Names are matched with spaces trimmed and collapsed (the collation
// already ignores case); vehicle numbers ignore spaces, dashes and case.

const VEHICLE_ENTRIES = 'cashinward WHERE IsStudentOrVehicle = 2'

const normalised = (column: string) => `REGEXP_REPLACE(TRIM(${column}), ' +', ' ')`
const normalisedVehicleNo = (column: string) => `UPPER(REPLACE(REPLACE(${column}, ' ', ''), '-', ''))`

/** Distinct values of a name column, one per spelling-insensitive group, in upper case */
function distinctNames(column: string, where: string, params: string[], db?: Db) {
  return query<{ name: string }>(
    `SELECT UPPER(${normalised(column)}) AS name FROM ${VEHICLE_ENTRIES}
       AND ${column} IS NOT NULL AND TRIM(${column}) <> ''${where}
     GROUP BY UPPER(${normalised(column)})
     ORDER BY name`,
    params,
    db,
  ).then((rows) => rows.map((row) => row.name))
}

export function findOwnerFirstNames(db?: Db) {
  return distinctNames('Firstname', '', [], db)
}

export function findOwnerMiddleNames(firstName: string, db?: Db) {
  return distinctNames('Middlename', ` AND ${normalised('Firstname')} = ?`, [firstName], db)
}

export function findOwnerLastNames(firstName: string, middleName: string | null, db?: Db) {
  return distinctNames(
    'Lastname',
    ` AND ${normalised('Firstname')} = ?${middleName ? ` AND ${normalised('Middlename')} = ?` : ''}`,
    middleName ? [firstName, middleName] : [firstName],
    db,
  )
}

/** Safety cap on one search */
export const SEARCH_LIMIT = 500

export interface VehicleWorkFilters {
  firstName: string | null
  middleName: string | null
  lastName: string | null
  /** Spaces, dashes and case already removed: "MH14BJ2834" */
  vehicleNo: string | null
}

export function searchVehicleWork({ firstName, middleName, lastName, vehicleNo }: VehicleWorkFilters, db?: Db) {
  const conditions: string[] = []
  const params: string[] = []
  for (const [column, value] of [
    ['Firstname', firstName],
    ['Middlename', middleName],
    ['Lastname', lastName],
  ] as const) {
    if (value) {
      conditions.push(`${normalised(column)} = ?`)
      params.push(value)
    }
  }
  if (vehicleNo) {
    // Partial numbers work too: "2834" finds "MH-14 BJ-2834"
    conditions.push(`${normalisedVehicleNo('vehicleno')} LIKE ?`)
    params.push(`%${vehicleNo}%`)
  }

  return query<VehicleWorkResult>(
    `SELECT InwardId AS inwardId, TRIM(vehicleno) AS vehicleNo,
            DATE_FORMAT(Dateofwork, '%Y-%m-%d') AS dateOfWork,
            TRIM(COALESCE(Firstname, '')) AS firstName, TRIM(COALESCE(Middlename, '')) AS middleName,
            TRIM(COALESCE(Lastname, '')) AS lastName,
            REPLACE(TRIM(TypeOfWork), ',', ', ') AS typeOfWork
     FROM ${VEHICLE_ENTRIES}${conditions.length ? ` AND ${conditions.join(' AND ')}` : ''}
     ORDER BY Dateofwork DESC, InwardId DESC
     LIMIT ${SEARCH_LIMIT}`,
    params,
    db,
  )
}

// ── Vehicle Daily Work: one entry in `cashinward` (its payments: features/inward-payment) ──
// No AUTO_INCREMENT or keys, so ids are MAX + 1 under a lock. InwardId is shared with student
// entries, so the next id is taken over the whole table, not only the vehicle rows.

/** The vehicle's latest entry, to fill the owner's details from. `vehicleNos` are spellings without spaces or dashes. */
export function findLatestVehicleWorkId(vehicleNos: string[], db?: Db) {
  return queryOne<{ inwardId: number }>(
    `SELECT InwardId AS inwardId FROM ${VEHICLE_ENTRIES}
       AND ${normalisedVehicleNo('vehicleno')} IN (${vehicleNos.map(() => '?').join(', ')})
     ORDER BY InwardId DESC LIMIT 1`,
    vehicleNos,
    db,
  )
}

/** "contains" pattern; `|` escapes % and _ so they match themselves (the backslash depends on sql_mode) */
const contains = (text: string) => `%${text.replace(/[|%_]/g, '|$&')}%`

/**
 * One branch's entries. Every word of the search must be the inward ID or appear in the vehicle no.
 * (ignoring spaces and dashes), the owner name, a phone no. or the type of work. null lists them all.
 */
function listWhere(branchId: number, search: string | null): { sql: string; params: (string | number)[] } {
  const words = search?.split(' ').filter(Boolean) ?? []
  const wordMatch = `(CAST(InwardId AS CHAR) = ?
      OR ${normalisedVehicleNo('vehicleno')} LIKE ? ESCAPE '|'
      OR CONCAT_WS(' ', Firstname, Middlename, Lastname) LIKE ? ESCAPE '|'
      OR CAST(Phoneno AS CHAR) LIKE ? ESCAPE '|'
      OR CAST(Phone2 AS CHAR) LIKE ? ESCAPE '|'
      OR TypeOfWork LIKE ? ESCAPE '|')`
  return {
    sql: `${VEHICLE_ENTRIES} AND BranchID = ?${words.map(() => ` AND ${wordMatch}`).join('')}`,
    params: [
      branchId,
      ...words.flatMap((word) => {
        const like = contains(word)
        return [word, contains(word.replace(/-/g, '')), like, like, like, like]
      }),
    ],
  }
}

/** A row of the entries table as stored: DECIMAL comes back as a string */
export type StoredVehicleWorkListRow = Omit<VehicleWorkListRow, 'totalAmount' | 'paidAmount' | 'balanceAmount'> & {
  totalAmount: string | null
  paidAmount: string
}

/** One page of entries, newest first. Payments are added up for that page's rows only. */
export function findVehicleWorkPage(branchId: number, search: string | null, offset: number, limit: number, db?: Db) {
  const where = listWhere(branchId, search)
  return query<StoredVehicleWorkListRow>(
    `SELECT c.*,
            (SELECT COALESCE(SUM(p.PaidAmount), 0) FROM inwarddetails p WHERE p.InwardID = c.inwardId) AS paidAmount
     FROM (
       SELECT InwardId AS inwardId, TRIM(COALESCE(vehicleno, '')) AS vehicleNo,
              -- A missing middle or last name was typed as "."
              CONCAT_WS(' ', TRIM(Firstname), NULLIF(TRIM(Middlename), '.'), NULLIF(TRIM(Lastname), '.')) AS ownerName,
              DATE_FORMAT(Dateofwork, '%Y-%m-%d') AS dateOfWork,
              REPLACE(TRIM(COALESCE(TypeOfWork, '')), ',', ', ') AS typeOfWork,
              TotalAmount AS totalAmount
       FROM ${where.sql}
       ORDER BY InwardId DESC
       LIMIT ? OFFSET ?
     ) c
     ORDER BY c.inwardId DESC`,
    [...where.params, limit, offset],
    db,
  )
}

export async function countVehicleWork(branchId: number, search: string | null, db?: Db) {
  const where = listWhere(branchId, search)
  const row = await queryOne<{ total: number }>(`SELECT COUNT(*) AS total FROM ${where.sql}`, where.params, db)
  return Number(row?.total ?? 0)
}

const VEHICLE_ENTRY_BY_ID = 'InwardId = ? AND IsStudentOrVehicle = 2'

/** The next free InwardId. Call inside a transaction; the lock holds until it ends. */
export async function lockNextInwardId(db: Db) {
  const row = await queryOne<{ nextId: number }>(
    'SELECT COALESCE(MAX(InwardId), 0) + 1 AS nextId FROM cashinward FOR UPDATE',
    [],
    db,
  )
  return Number(row?.nextId ?? 1)
}

/** The columns the form edits, already in their stored form */
export interface VehicleWorkRow {
  inwardTypeId: number
  firstName: string
  middleName: string
  lastName: string
  address: string
  phoneNo: number
  /** -1 when empty, as the old application stored it */
  phoneNo2: number
  birthDate: string | null
  dateOfWork: string
  /** Ticked items then "other", comma-separated */
  typeOfWork: string
  docSubmitted: string
  vehicleNo: string
  vehicleClass: string
  totalAmount: number
  otherTypeOfWork: string
  otherDocSubmitted: string
}

export function insertVehicleWork(
  row: VehicleWorkRow & { inwardId: number; registeredBy: number; branchId: number | null },
  db: Db,
) {
  // Status columns start the way the old application left them: not submitted, ready or issued
  return execute(
    `INSERT INTO cashinward
       (InwardId, InwardTypeID, Firstname, Middlename, Lastname, Address1, Phoneno, Birthdate, Dateofwork,
        TypeOfWork, Docsubmitted, vehicleno, class, IsSubmitted, IsReady, Isissued, Issuedto, pendingresons,
        TotalAmount, RecievedForm, IsStudentOrVehicle, RegisteredBy, ChequeNoBankName, ExpenceAmount, Phone2,
        OtherTypeOfWork, OtherDocSubmitted, BranchID)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'N', 'N', 'N', '', '', ?, -1, 2, ?, '', 0, ?, ?, ?, ?)`,
    [
      row.inwardId, row.inwardTypeId, row.firstName, row.middleName, row.lastName, row.address, row.phoneNo,
      row.birthDate, row.dateOfWork, row.typeOfWork, row.docSubmitted, row.vehicleNo, row.vehicleClass,
      row.totalAmount, row.registeredBy, row.phoneNo2, row.otherTypeOfWork, row.otherDocSubmitted, row.branchId,
    ],
    db,
  )
}

export function updateVehicleWork(row: VehicleWorkRow & { inwardId: number }, db: Db) {
  return execute(
    `UPDATE cashinward
     SET InwardTypeID = ?, Firstname = ?, Middlename = ?, Lastname = ?, Address1 = ?, Phoneno = ?, Birthdate = ?,
         Dateofwork = ?, TypeOfWork = ?, Docsubmitted = ?, vehicleno = ?, class = ?, TotalAmount = ?, Phone2 = ?,
         OtherTypeOfWork = ?, OtherDocSubmitted = ?
     WHERE ${VEHICLE_ENTRY_BY_ID}`,
    [
      row.inwardTypeId, row.firstName, row.middleName, row.lastName, row.address, row.phoneNo, row.birthDate,
      row.dateOfWork, row.typeOfWork, row.docSubmitted, row.vehicleNo, row.vehicleClass, row.totalAmount,
      row.phoneNo2, row.otherTypeOfWork, row.otherDocSubmitted, row.inwardId,
    ],
    db,
  )
}

/** A vehicle entry as stored, before the service turns it into form values */
export interface StoredVehicleWork {
  inwardId: number
  inwardTypeId: number
  firstName: string
  middleName: string
  lastName: string
  address: string
  phoneNo: number | null
  phoneNo2: number | null
  birthDate: string | null
  dateOfWork: string | null
  typeOfWork: string
  docSubmitted: string
  vehicleNo: string
  vehicleClass: string
  /** DECIMAL comes back as a string */
  totalAmount: string
  otherTypeOfWork: string
  otherDocSubmitted: string
}

/** One vehicle entry, or null. `lock` holds the row until the transaction ends. */
export function findVehicleWorkById(inwardId: number, db?: Db, lock = false) {
  return queryOne<StoredVehicleWork>(
    `SELECT InwardId AS inwardId, InwardTypeID AS inwardTypeId, TRIM(COALESCE(Firstname, '')) AS firstName,
            TRIM(COALESCE(Middlename, '')) AS middleName, TRIM(COALESCE(Lastname, '')) AS lastName,
            TRIM(COALESCE(Address1, '')) AS address, Phoneno AS phoneNo, Phone2 AS phoneNo2,
            DATE_FORMAT(Birthdate, '%Y-%m-%d') AS birthDate, DATE_FORMAT(Dateofwork, '%Y-%m-%d') AS dateOfWork,
            COALESCE(TypeOfWork, '') AS typeOfWork, COALESCE(Docsubmitted, '') AS docSubmitted,
            TRIM(COALESCE(vehicleno, '')) AS vehicleNo, TRIM(COALESCE(class, '')) AS vehicleClass,
            TotalAmount AS totalAmount, TRIM(COALESCE(OtherTypeOfWork, '')) AS otherTypeOfWork,
            TRIM(COALESCE(OtherDocSubmitted, '')) AS otherDocSubmitted
     FROM cashinward WHERE ${VEHICLE_ENTRY_BY_ID} LIMIT 1${lock ? ' FOR UPDATE' : ''}`,
    [inwardId],
    db,
  )
}

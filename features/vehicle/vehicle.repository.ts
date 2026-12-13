import 'server-only'
import { execute, query, queryOne, type Db } from '@/lib/db/query'
import type { TaxType, VehicleFields, VehicleListRow, VehicleOwner, VehicleSearchRow } from './vehicle.types'

// SQL for vehicles. `vehicalmaster` holds the vehicle and owner; `tax`, `insurence`, `permit`
// (the regional permit), `fitness` and `puc` hold one row each per vehicle, keyed by `vehicalno`.
// All are keyed by the vehicle no. ("MH14KA-4884"); the collation ignores case.

/** `taxmaster`, in id order */
export function findTaxTypes(db?: Db) {
  return query<TaxType>(
    `SELECT id, TRIM(taxtype) AS name FROM taxmaster
     WHERE taxtype IS NOT NULL AND TRIM(taxtype) <> ''
     ORDER BY id`,
    [],
    db,
  )
}

const day = (column: string) => `DATE_FORMAT(${column}, '%Y-%m-%d')`
const text = (column: string) => `TRIM(COALESCE(${column}, ''))`

/** A vehicle as stored: dates as 'YYYY-MM-DD', phones as stored (0 / -1 mean none) */
export interface StoredVehicle {
  vehicleNo: string
  vehicleClass: string
  firstName: string
  middleName: string
  lastName: string
  birthDate: string | null
  address: string
  ownerPhone: number | string | null
  make: string
  registrationDate: string | null
  model: string
  engineNo: string
  chassisNo: string
  arrivedDate: string | null
  region: string
  bodyType: string
  seatingCapacity: string
  rrCbr: string
  rlw: string
  uw: string
  lc: string
  transferOwner: string
  transferRelation: string
  transferAddress: string
  transferPhone: number | string | null
  taxType: string
  taxFrom: string | null
  taxTo: string | null
  taxReceiptNo: string
  taxDate: string | null
  insuranceCompany: string
  policyNo: string
  insuranceFrom: string | null
  insuranceTo: string | null
  regionalPermitNo: string
  regionalPermitFrom: string | null
  regionalPermitTo: string | null
  nationalPermitNo: string
  nationalPermitFrom: string | null
  nationalPermitTo: string | null
  fitnessFrom: string | null
  fitnessTo: string | null
  pucFrom: string | null
  pucTo: string | null
  professionalTaxFrom: string | null
  professionalTaxTo: string | null
  professionalTaxReceipt: string
  environmentalTaxFrom: string | null
  environmentalTaxTo: string | null
  environmentalTaxReceipt: string
  speedGovernorNo: string
  speedGovernorCompany: string
  sealNo: string
  speedGovernorDate: string | null
  nocFromState: string
  nocFrom: string
  nocTo: string
  nocToState: string
}

/**
 * The vehicle stored under any of `vehicleNos` (spellings of one number, e.g. "MH14MH-758" and
 * "MH14MH-0758"). If more than one exists, the first spelling wins.
 */
export function findVehicleByNo(vehicleNos: string[], db?: Db) {
  const placeholders = vehicleNos.map(() => '?').join(', ')
  return queryOne<StoredVehicle>(
    `SELECT v.vehicleno AS vehicleNo, ${text('v.vehicleclass')} AS vehicleClass,
            ${text('v.Firstname')} AS firstName, ${text('v.Middlename')} AS middleName,
            ${text('v.Lastname')} AS lastName, ${day('v.Birthdate')} AS birthDate,
            ${text('v.address1')} AS address, v.ownerphone AS ownerPhone,
            ${text('v.make')} AS make, ${day('v.regdate')} AS registrationDate, ${text('v.model')} AS model,
            ${text('v.engineno')} AS engineNo, ${text('v.chasisno')} AS chassisNo,
            ${day('v.arriveddate')} AS arrivedDate, ${text('v.region')} AS region,
            ${text('v.bodytype')} AS bodyType, ${text('v.settingcapacity')} AS seatingCapacity,
            ${text('v.rrcbr')} AS rrCbr, ${text('v.rlw')} AS rlw, ${text('v.uw')} AS uw, ${text('v.lc')} AS lc,
            ${text('v.tarnsferowner')} AS transferOwner, ${text('v.transferrelation')} AS transferRelation,
            ${text('v.address2')} AS transferAddress, v.phoneno AS transferPhone,
            ${text('t.taxtype')} AS taxType, ${day('t.taxfromdate')} AS taxFrom, ${day('t.taxtodate')} AS taxTo,
            ${text('t.receipt_no')} AS taxReceiptNo, ${day('t.receiveddate')} AS taxDate,
            ${text('i.companyname')} AS insuranceCompany, ${text('i.policeno')} AS policyNo,
            ${day('i.insurencefromdate')} AS insuranceFrom, ${day('i.insurencetodate')} AS insuranceTo,
            ${text('p.permitno')} AS regionalPermitNo, ${day('p.permitfromdate')} AS regionalPermitFrom,
            ${day('p.permittodate')} AS regionalPermitTo,
            ${text('v.NationalPermitNo')} AS nationalPermitNo, ${day('v.NationalPermitFrom')} AS nationalPermitFrom,
            ${day('v.NationalPermitTo')} AS nationalPermitTo,
            ${day('f.fitnessfromdate')} AS fitnessFrom, ${day('f.fitnesstodate')} AS fitnessTo,
            ${day('u.pucfromdate')} AS pucFrom, ${day('u.puctodate')} AS pucTo,
            ${day('v.proftaxfrom')} AS professionalTaxFrom, ${day('v.proftaxto')} AS professionalTaxTo,
            ${text('v.proftaxreceiptdate')} AS professionalTaxReceipt,
            ${day('v.Enviortaxfrom')} AS environmentalTaxFrom, ${day('v.Enviortaxto')} AS environmentalTaxTo,
            ${text('v.Enviortaxreceiptdate')} AS environmentalTaxReceipt,
            ${text('v.speedgovno')} AS speedGovernorNo, ${text('v.speedgovcompany')} AS speedGovernorCompany,
            ${text('v.seatno')} AS sealNo, ${day('v.speeddate')} AS speedGovernorDate,
            ${text('v.NocFromState')} AS nocFromState, ${text('v.NocFrom')} AS nocFrom,
            ${text('v.Nocto')} AS nocTo, ${text('v.NoctoState')} AS nocToState
     FROM vehicalmaster v
     LEFT JOIN tax t ON t.vehicalno = v.vehicleno
     LEFT JOIN insurence i ON i.vehicalno = v.vehicleno
     LEFT JOIN permit p ON p.vehicalno = v.vehicleno
     LEFT JOIN fitness f ON f.vehicalno = v.vehicleno
     LEFT JOIN puc u ON u.vehicalno = v.vehicleno
     WHERE v.vehicleno IN (${placeholders})
     ORDER BY FIELD(v.vehicleno, ${placeholders})
     LIMIT 1`,
    [...vehicleNos, ...vehicleNos],
    db,
  )
}

// ── The vehicles list ──
// Owner names were stored both whole (`ownername`) and in parts, and the two don't always agree,
// so both are searched; the whole name is shown when there is one.

const OWNER_NAME = `COALESCE(NULLIF(TRIM(ownername), ''), CONCAT_WS(' ', TRIM(Firstname), TRIM(Middlename), TRIM(Lastname)))`

/** "contains" pattern; `|` escapes % and _ so they match themselves (the backslash depends on sql_mode) */
const contains = (text: string) => `%${text.replace(/[|%_]/g, '|$&')}%`

/**
 * Every word of the search must appear in the vehicle no. (ignoring dashes), the owner name or the
 * mobile no., so "sagar pawar" finds "SAGAR AMARJIT PAWAR" and "mh14ka 4884" finds "MH14KA-4884".
 * null lists every vehicle.
 */
function listWhere(search: string | null): { sql: string; params: string[] } {
  if (!search) return { sql: '', params: [] }
  const words = search.split(' ').filter(Boolean)
  const wordMatch = `(REPLACE(vehicleno, '-', '') LIKE ? ESCAPE '|'
      OR ownername LIKE ? ESCAPE '|'
      OR CONCAT_WS(' ', TRIM(Firstname), TRIM(Middlename), TRIM(Lastname)) LIKE ? ESCAPE '|'
      OR CAST(ownerphone AS CHAR) LIKE ? ESCAPE '|')`
  return {
    sql: `WHERE ${words.map(() => wordMatch).join(' AND ')}`,
    params: words.flatMap((word) => {
      const like = contains(word)
      return [contains(word.replace(/-/g, '')), like, like, like]
    }),
  }
}

/** One page of vehicles, newest first */
export function findVehiclePage(search: string | null, offset: number, limit: number, db?: Db) {
  const where = listWhere(search)
  return query<Omit<VehicleListRow, 'mobileNo'> & { mobileNo: number | string | null }>(
    `SELECT vehicleno AS vehicleNo, ${OWNER_NAME} AS ownerName, ownerphone AS mobileNo,
            ${text('vehicleclass')} AS vehicleClass, ${text('make')} AS make, ${text('model')} AS model,
            ${day('regdate')} AS registrationDate
     FROM vehicalmaster ${where.sql}
     ORDER BY VehicleID DESC
     LIMIT ? OFFSET ?`,
    [...where.params, limit, offset],
    db,
  )
}

export async function countVehicles(search: string | null, db?: Db) {
  const where = listWhere(search)
  const row = await queryOne<{ total: number }>(`SELECT COUNT(*) AS total FROM vehicalmaster ${where.sql}`, where.params, db)
  return Number(row?.total ?? 0)
}

/** For Search Vehicle. Names match with spaces collapsed; `vehicleNo` has its spaces and dashes removed. */
export function searchVehicles(
  filters: { firstName: string | null; middleName: string | null; lastName: string | null; vehicleNo: string | null },
  limit: number,
  db?: Db,
) {
  const conditions: string[] = []
  const params: (string | number)[] = []
  for (const [column, value] of [
    ['Firstname', filters.firstName],
    ['Middlename', filters.middleName],
    ['Lastname', filters.lastName],
  ] as const) {
    if (!value) continue
    conditions.push(`REGEXP_REPLACE(TRIM(${column}), ' +', ' ') = ?`)
    params.push(value)
  }
  if (filters.vehicleNo) {
    conditions.push("REPLACE(REPLACE(vehicleno, ' ', ''), '-', '') LIKE ? ESCAPE '|'")
    params.push(contains(filters.vehicleNo))
  }
  return query<VehicleSearchRow>(
    `SELECT vehicleno AS vehicleNo, ${OWNER_NAME} AS ownerName, ${text('vehicleclass')} AS vehicleClass
     FROM vehicalmaster${conditions.length ? ` WHERE ${conditions.join(' AND ')}` : ''}
     ORDER BY VehicleID DESC
     LIMIT ?`,
    [...params, limit],
    db,
  )
}

// A missing middle or last name was typed as "."
const OWNER_KEY = `REGEXP_REPLACE(CONCAT_WS(' ', TRIM(Firstname), NULLIF(TRIM(Middlename), '.'), NULLIF(TRIM(Lastname), '.')), ' +', ' ')`

/**
 * Owners whose name or mobile no. contains every word, each with the details of their newest vehicle.
 * An owner is a name and mobile no. together: many mobiles are shared (agents), and so are many names.
 * Names starting with the search come first, then owners with the most vehicles.
 */
export function findOwners(search: string, limit: number, db?: Db) {
  // Matched on the name as typed, as tidying its spaces for every vehicle is slow
  const words = search.split(' ').filter(Boolean)
  return query<VehicleOwner>(
    `SELECT id, firstName, middleName, lastName, mobileNo, address, birthDate, vehicles
     FROM (
       SELECT o.*,
              ROW_NUMBER() OVER (PARTITION BY ownerKey, mobileNo ORDER BY id DESC) AS newest,
              COUNT(*) OVER (PARTITION BY ownerKey, mobileNo) AS vehicles
       FROM (
         SELECT VehicleID AS id, ${OWNER_KEY} AS ownerKey,
                CONCAT_WS(' ', Firstname, Middlename, Lastname) AS typedName,
                ${text('Firstname')} AS firstName, ${text('Middlename')} AS middleName, ${text('Lastname')} AS lastName,
                CASE WHEN ownerphone >= 1000000000 THEN CAST(ownerphone AS CHAR) ELSE '' END AS mobileNo,
                ${text('address1')} AS address, ${day('Birthdate')} AS birthDate
         FROM vehicalmaster
       ) o
       WHERE ${words.map(() => "(typedName LIKE ? ESCAPE '|' OR mobileNo LIKE ? ESCAPE '|')").join(' AND ')}
     ) owners
     WHERE newest = 1
     ORDER BY ownerKey LIKE ? ESCAPE '|' DESC, vehicles DESC, ownerKey, id
     LIMIT ?`,
    [...words.flatMap((word) => [contains(word), contains(word)]), contains(search).slice(1), limit],
    db,
  )
}

// ── Saving a vehicle ──

type VehicleTable = 'vehicalmaster' | 'tax' | 'insurence' | 'permit' | 'fitness' | 'puc'

/** Each table's id (MAX + 1; no AUTO_INCREMENT) and vehicle no. (primary key) columns */
const TABLES: Record<VehicleTable, { id: string; key: string }> = {
  vehicalmaster: { id: 'VehicleID', key: 'vehicleno' },
  tax: { id: 'ID', key: 'vehicalno' },
  insurence: { id: 'ID', key: 'vehicalno' },
  permit: { id: 'ID', key: 'vehicalno' },
  fitness: { id: 'ID', key: 'vehicalno' },
  puc: { id: 'ID', key: 'vehicalno' },
}
const TABLE_NAMES = Object.keys(TABLES) as VehicleTable[]

type ColumnValue = [column: string, value: string | number | null]

/** Where each field is stored. Only these fixed names are put into the SQL below. */
const COLUMNS: Record<keyof VehicleFields, [VehicleTable, string]> = {
  vehicleClass: ['vehicalmaster', 'vehicleclass'],
  ownerFirstName: ['vehicalmaster', 'Firstname'],
  ownerMiddleName: ['vehicalmaster', 'Middlename'],
  ownerLastName: ['vehicalmaster', 'Lastname'],
  birthDate: ['vehicalmaster', 'Birthdate'],
  address: ['vehicalmaster', 'address1'],
  mobileNo: ['vehicalmaster', 'ownerphone'],
  make: ['vehicalmaster', 'make'],
  registrationDate: ['vehicalmaster', 'regdate'],
  model: ['vehicalmaster', 'model'],
  engineNo: ['vehicalmaster', 'engineno'],
  chassisNo: ['vehicalmaster', 'chasisno'],
  arrivedDate: ['vehicalmaster', 'arriveddate'],
  region: ['vehicalmaster', 'region'],
  bodyType: ['vehicalmaster', 'bodytype'],
  seatingCapacity: ['vehicalmaster', 'settingcapacity'],
  rrCbr: ['vehicalmaster', 'rrcbr'],
  rlw: ['vehicalmaster', 'rlw'],
  uw: ['vehicalmaster', 'uw'],
  lc: ['vehicalmaster', 'lc'],
  transferOwner: ['vehicalmaster', 'tarnsferowner'],
  transferSonOf: ['vehicalmaster', 'transferrelation'],
  transferAddress: ['vehicalmaster', 'address2'],
  transferPhone: ['vehicalmaster', 'phoneno'],
  tax: ['tax', 'taxtype'],
  taxFrom: ['tax', 'taxfromdate'],
  taxTo: ['tax', 'taxtodate'],
  taxReceiptNo: ['tax', 'receipt_no'],
  taxDate: ['tax', 'receiveddate'],
  insuranceCompany: ['insurence', 'companyname'],
  policyNo: ['insurence', 'policeno'],
  insuranceFrom: ['insurence', 'insurencefromdate'],
  insuranceTo: ['insurence', 'insurencetodate'],
  regionalPermitNo: ['permit', 'permitno'],
  regionalPermitFrom: ['permit', 'permitfromdate'],
  regionalPermitTo: ['permit', 'permittodate'],
  nationalPermitNo: ['vehicalmaster', 'NationalPermitNo'],
  nationalPermitFrom: ['vehicalmaster', 'NationalPermitFrom'],
  nationalPermitTo: ['vehicalmaster', 'NationalPermitTo'],
  fitnessFrom: ['fitness', 'fitnessfromdate'],
  fitnessTo: ['fitness', 'fitnesstodate'],
  pucFrom: ['puc', 'pucfromdate'],
  pucTo: ['puc', 'puctodate'],
  professionalTaxFrom: ['vehicalmaster', 'proftaxfrom'],
  professionalTaxTo: ['vehicalmaster', 'proftaxto'],
  professionalTaxReceiptNo: ['vehicalmaster', 'proftaxreceiptdate'],
  environmentalTaxFrom: ['vehicalmaster', 'Enviortaxfrom'],
  environmentalTaxTo: ['vehicalmaster', 'Enviortaxto'],
  environmentalTaxReceiptNo: ['vehicalmaster', 'Enviortaxreceiptdate'],
  speedGovernorNo: ['vehicalmaster', 'speedgovno'],
  speedGovernorCompany: ['vehicalmaster', 'speedgovcompany'],
  sealNo: ['vehicalmaster', 'seatno'],
  speedGovernorDate: ['vehicalmaster', 'speeddate'],
  nocFromState: ['vehicalmaster', 'NocFromState'],
  nocFrom: ['vehicalmaster', 'NocFrom'],
  nocIssuedTo: ['vehicalmaster', 'Nocto'],
  nocToState: ['vehicalmaster', 'NoctoState'],
}

/** Fields in their stored form, plus the owner's whole name, which is stored next to its parts */
export type VehicleColumns = Partial<Record<keyof VehicleFields | 'ownerName', string | number | null>>

/** The values that go into one table */
function columnsOf(table: VehicleTable, values: VehicleColumns) {
  return Object.entries(values).flatMap(([field, value]): ColumnValue[] => {
    const [fieldTable, column] =
      field === 'ownerName' ? ['vehicalmaster', 'ownername'] : COLUMNS[field as keyof VehicleFields]
    return fieldTable === table ? [[column, value]] : []
  })
}

/** The owner's name parts of one vehicle, or null if it's gone. Holds its row until the transaction ends. */
export function lockVehicle(vehicleNo: string, db: Db) {
  return queryOne<{ ownerFirstName: string; ownerMiddleName: string; ownerLastName: string }>(
    `SELECT ${text('Firstname')} AS ownerFirstName, ${text('Middlename')} AS ownerMiddleName,
            ${text('Lastname')} AS ownerLastName
     FROM vehicalmaster WHERE vehicleno = ? FOR UPDATE`,
    [vehicleNo],
    db,
  )
}

/** Changes only the given fields, in whichever tables hold them */
export async function updateVehicleColumns(vehicleNo: string, values: VehicleColumns, db: Db) {
  for (const table of TABLE_NAMES) {
    const columns = columnsOf(table, values)
    if (columns.length === 0) continue
    const result = await execute(
      `UPDATE ${table} SET ${columns.map(([column]) => `${column} = ?`).join(', ')} WHERE ${TABLES[table].key} = ?`,
      [...columns.map(([, value]) => value), vehicleNo],
      db,
    )
    // Every vehicle has a row in each table; without one the change would be lost unnoticed
    if (result.affectedRows === 0) throw new Error(`No ${table} row for vehicle ${vehicleNo}`)
  }
}

/** Locks a table and gives its next id. Call inside a transaction. */
async function lockNextId(table: VehicleTable, db: Db) {
  const row = await queryOne<{ nextId: number }>(
    `SELECT COALESCE(MAX(${TABLES[table].id}), 0) + 1 AS nextId FROM ${table} FOR UPDATE`,
    [],
    db,
  )
  return Number(row?.nextId ?? 1)
}

/** Taken before the duplicate check, so two people can't add the same number at once */
export const lockNextVehicleId = (db: Db) => lockNextId('vehicalmaster', db)

/** Adds the vehicle's row to each of the tables */
export async function insertVehicle(vehicleId: number, vehicleNo: string, values: VehicleColumns, db: Db) {
  for (const table of TABLE_NAMES) {
    const isVehicle = table === 'vehicalmaster'
    const columns: ColumnValue[] = [
      [TABLES[table].id, isVehicle ? vehicleId : await lockNextId(table, db)],
      [TABLES[table].key, vehicleNo],
      // InwardID is 1 and vehicaltype '' in every existing row
      ['InwardID', 1],
      ...(isVehicle ? [['vehicaltype', ''] as ColumnValue] : []),
      ...columnsOf(table, values),
    ]
    await execute(
      `INSERT INTO ${table} (${columns.map(([column]) => column).join(', ')})
       VALUES (${columns.map(() => '?').join(', ')})`,
      columns.map(([, value]) => value),
      db,
    )
  }
}

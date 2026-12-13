import 'server-only'
import { execute, query, queryOne, type Db } from '@/lib/db/query'
import type { StudentListRow, StudentSearchResult } from './student.types'

// SQL for the `student` table. No business rules here — see student.service.ts.
//
// Names were typed in by hand over the years, so the same name appears as "Shinde", "shinde",
// "GANESH " … Matching therefore trims and collapses spaces (the collation already ignores case),
// and the dropdowns list each name once, in upper case.

/** A name column normalised for matching: "  GANESH   K " → "GANESH K" (case is ignored by the collation) */
const normalised = (column: string) => `REGEXP_REPLACE(TRIM(${column}), ' +', ' ')`

/** Distinct values of a name column, one per spelling-insensitive group, in upper case */
function distinctNames(column: string, where: string, params: string[], db?: Db) {
  return query<{ name: string }>(
    `SELECT UPPER(${normalised(column)}) AS name FROM student
     WHERE ${column} IS NOT NULL AND TRIM(${column}) <> ''${where}
     GROUP BY UPPER(${normalised(column)})
     ORDER BY name`,
    params,
    db,
  ).then((rows) => rows.map((row) => row.name))
}

export function findFirstNames(db?: Db) {
  return distinctNames('traineefirstname', '', [], db)
}

export function findMiddleNames(firstName: string, db?: Db) {
  return distinctNames('traineemiddlename', ` AND ${normalised('traineefirstname')} = ?`, [firstName], db)
}

export function findLastNames(firstName: string, middleName: string | null, db?: Db) {
  return distinctNames(
    'traineelasttname',
    ` AND ${normalised('traineefirstname')} = ?${middleName ? ` AND ${normalised('traineemiddlename')} = ?` : ''}`,
    middleName ? [firstName, middleName] : [firstName],
    db,
  )
}

/** Safety cap on one search; the most common first name has fewer than 100 students */
export const SEARCH_LIMIT = 500

export interface StudentSearchFilters {
  firstName: string
  middleName: string | null
  lastName: string | null
  /** 'YYYY-MM-DD' */
  birthDate: string | null
}

export function searchStudents({ firstName, middleName, lastName, birthDate }: StudentSearchFilters, db?: Db) {
  const conditions = [`${normalised('traineefirstname')} = ?`]
  const params: string[] = [firstName]
  if (middleName) {
    conditions.push(`${normalised('traineemiddlename')} = ?`)
    params.push(middleName)
  }
  if (lastName) {
    conditions.push(`${normalised('traineelasttname')} = ?`)
    params.push(lastName)
  }
  if (birthDate) {
    conditions.push('DATE(birthdate) = ?')
    params.push(birthDate)
  }

  return query<StudentSearchResult>(
    `SELECT StudentID AS studentId, inwardid AS inwardId,
            DATE_FORMAT(dateofenroll, '%Y-%m-%d') AS dateOfWork,
            TRIM(traineefirstname) AS firstName, TRIM(COALESCE(traineemiddlename, '')) AS middleName,
            TRIM(COALESCE(traineelasttname, '')) AS lastName,
            DATE_FORMAT(birthdate, '%Y-%m-%d') AS birthDate
     FROM student
     WHERE ${conditions.join(' AND ')}
     ORDER BY dateofenroll DESC, StudentID DESC
     LIMIT ${SEARCH_LIMIT}`,
    params,
    db,
  )
}

// ── Students table (Student Registration page) ──
// `studentenrolldetails` has one row per student, linked by InwardID, with the class and LLR no.

/** "contains" pattern; `|` escapes % and _ so they match themselves (the backslash depends on sql_mode) */
const contains = (text: string) => `%${text.replace(/[|%_]/g, '|$&')}%`
const FULL_NAME = `CONCAT_WS(' ', TRIM(s.traineefirstname), TRIM(s.traineemiddlename), TRIM(s.traineelasttname))`
const STUDENT_LIST_FROM = 'FROM student s LEFT JOIN studentenrolldetails e ON e.InwardID = s.inwardid'

/** Every word must match the name, mobile no., inward ID or LLR no. */
function studentListWhere(search: string | null): { sql: string; params: string[] } {
  if (!search) return { sql: '', params: [] }
  const words = search.split(' ').filter(Boolean)
  const wordMatch = `(${FULL_NAME} LIKE ? ESCAPE '|'
      OR CAST(s.mobileno AS CHAR) LIKE ? ESCAPE '|'
      OR CAST(s.inwardid AS CHAR) LIKE ? ESCAPE '|'
      OR e.learninglicno LIKE ? ESCAPE '|')`
  return {
    sql: `WHERE ${words.map(() => wordMatch).join(' AND ')}`,
    params: words.flatMap((word) => Array<string>(4).fill(contains(word))),
  }
}

/** One page of students, newest first. Phones are stored as numbers (0 / -1 mean none). */
export function findStudentPage(search: string | null, offset: number, limit: number, db?: Db) {
  const where = studentListWhere(search)
  return query<Omit<StudentListRow, 'mobileNo'> & { mobileNo: number | string | null }>(
    `SELECT s.StudentID AS studentId, s.inwardid AS inwardId, ${FULL_NAME} AS fullName, s.mobileno AS mobileNo,
            DATE_FORMAT(s.birthdate, '%Y-%m-%d') AS birthDate, DATE_FORMAT(s.dateofenroll, '%Y-%m-%d') AS enrollmentDate,
            TRIM(COALESCE(e.classofvehical, '')) AS vehicleClass, TRIM(COALESCE(e.learninglicno, '')) AS learningLicenceNo
     ${STUDENT_LIST_FROM} ${where.sql}
     ORDER BY s.StudentID DESC
     LIMIT ? OFFSET ?`,
    [...where.params, limit, offset],
    db,
  )
}

export async function countStudents(search: string | null, db?: Db) {
  const where = studentListWhere(search)
  const row = await queryOne<{ total: number }>(`SELECT COUNT(*) AS total ${STUDENT_LIST_FROM} ${where.sql}`, where.params, db)
  return Number(row?.total ?? 0)
}

// ── One student (Student Registration edit page and its printable forms) ──

/** As stored: phone a number (0 / -1 mean none), amounts DECIMAL strings, dates 'YYYY-MM-DD' or null */
export interface StoredStudent {
  inwardId: number
  enrollmentDate: string | null
  rdlDdl: string | null
  firstName: string
  middleName: string
  lastName: string
  relation: string
  mobileNo: number | string | null
  birthDate: string | null
  age: number | null
  permanentAddress: string
  temporaryAddress: string
  email: string
  bloodGroup: string
  identificationMark: string
  qualification: string
  previousLicence: string
  previousLicenceClass: string
  previousLicenceNo: string
  previousLicenceIssuedOn: string | null
  previousLicenceExpiresOn: string | null
  learningLicenceNo: string
  learningLicenceIssuedOn: string | null
  learningLicenceExpiresOn: string | null
  totalAmount: string | null
  paidAmount: string | null
  classes: string
  otherClass: string
  licenceType: string
  acceptedBy: string
}

const isoDay = (column: string) => `DATE_FORMAT(${column}, '%Y-%m-%d')`
const trimmed = (column: string) => `TRIM(COALESCE(${column}, ''))`

/** The student registered under this inward ID, or null */
export function findStudentByInwardId(inwardId: number, db?: Db) {
  return queryOne<StoredStudent>(
    `SELECT s.inwardid AS inwardId, ${isoDay('s.dateofenroll')} AS enrollmentDate, s.rdlddl AS rdlDdl,
            ${trimmed('s.traineefirstname')} AS firstName, ${trimmed('s.traineemiddlename')} AS middleName,
            ${trimmed('s.traineelasttname')} AS lastName, ${trimmed('s.relation_swd')} AS relation, s.mobileno AS mobileNo,
            ${isoDay('s.birthdate')} AS birthDate, s.age AS age,
            ${trimmed('s.address_permenant')} AS permanentAddress, ${trimmed('s.address_temporoffice')} AS temporaryAddress,
            ${trimmed('s.email')} AS email, ${trimmed('s.bloodgroup')} AS bloodGroup, ${trimmed('s.idmark')} AS identificationMark,
            ${trimmed('s.edu_qualification')} AS qualification,
            ${trimmed('e.prev_lic')} AS previousLicence, ${trimmed('e.prev_lic_class')} AS previousLicenceClass,
            ${trimmed('e.prev_lic_no')} AS previousLicenceNo, ${isoDay('e.prev_lic_issuedate')} AS previousLicenceIssuedOn,
            ${isoDay('e.prev_lic_expirydate')} AS previousLicenceExpiresOn,
            ${trimmed('e.learninglicno')} AS learningLicenceNo, ${isoDay('e.learninglic_issuedate')} AS learningLicenceIssuedOn,
            ${isoDay('e.learninglic_expirydate')} AS learningLicenceExpiresOn,
            c.TotalAmount AS totalAmount,
            (SELECT SUM(d.PaidAmount) FROM inwarddetails d WHERE d.InwardID = s.inwardid) AS paidAmount,
            ${trimmed('e.classofvehical')} AS classes, ${trimmed('e.otherclass')} AS otherClass,
            ${trimmed('e.transportornon')} AS licenceType, ${trimmed('e.acceptedby')} AS acceptedBy
     FROM student s
     LEFT JOIN studentenrolldetails e ON e.InwardID = s.inwardid
     LEFT JOIN cashinward c ON c.InwardId = s.inwardid
     WHERE s.inwardid = ?
     LIMIT 1`,
    [inwardId],
    db,
  )
}

// ── Saving a student (Student Registration) ──
// A student is four rows, all keyed by the inward ID: `cashinward` (the fees entry, IsStudentOrVehicle = 1),
// `student`, `studentenrolldetails` and the payments in `inwarddetails` (features/inward-payment).
// No AUTO_INCREMENT, so StudentID and StudentEnrollID are MAX + 1 under a lock, like InwardId.

/** The columns the form edits, already in their stored form */
export interface StudentRow {
  inwardId: number
  enrollmentDate: string
  firstName: string
  middleName: string
  lastName: string
  relation: string
  mobileNo: number
  birthDate: string
  age: number
  permanentAddress: string
  temporaryAddress: string
  email: string
  bloodGroup: string
  identificationMark: string
  qualification: string
  /** 'Yes' or '' */
  rdlDdl: string
  /** The ticked classes only (cashinward.TypeOfWork) */
  typeOfWork: string
  totalAmount: number
  /** 'Yes' / 'No' */
  previousLicence: string
  previousLicenceNo: string
  previousLicenceClass: string
  previousLicenceIssuedOn: string | null
  previousLicenceExpiresOn: string | null
  learningLicenceNo: string
  learningLicenceIssuedOn: string | null
  learningLicenceExpiresOn: string | null
  /** 8 with a previous licence, else 4 (the application form printed) */
  formNo: number
  /** The ticked classes then the other class */
  classes: string
  otherClass: string
  /** 'Transport', 'NonTransport' or '' */
  transportOrNon: string
  acceptedBy: string
}

async function lockNextId(table: 'student' | 'studentenrolldetails', column: 'StudentID' | 'StudentEnrollID', db: Db) {
  const row = await queryOne<{ nextId: number }>(`SELECT COALESCE(MAX(${column}), 0) + 1 AS nextId FROM ${table} FOR UPDATE`, [], db)
  return Number(row?.nextId ?? 1)
}

export const lockNextStudentId = (db: Db) => lockNextId('student', 'StudentID', db)
export const lockNextStudentEnrollId = (db: Db) => lockNextId('studentenrolldetails', 'StudentEnrollID', db)

/** The fees entry, as the old sp_CashInward_Insert left a student's: no vehicle columns, statuses empty */
export function insertStudentInward(row: StudentRow & { registeredBy: number; branchId: number | null }, db: Db) {
  return execute(
    `INSERT INTO cashinward
       (InwardId, InwardTypeID, Firstname, Middlename, Lastname, Address1, Phoneno, Birthdate, Dateofwork,
        TypeOfWork, Docsubmitted, vehicleno, class, IsSubmitted, IsReady, Isissued, Issuedto, pendingresons,
        TotalAmount, RecievedForm, IsStudentOrVehicle, RegisteredBy, ChequeNoBankName, Phone2, BranchID)
     VALUES (?, 1, ?, ?, ?, ?, ?, ?, ?, ?, '', '', '', '', '', '', '', '', ?, -1, 1, ?, '', ?, ?)`,
    [
      row.inwardId, row.firstName, row.middleName, row.lastName, row.permanentAddress, row.mobileNo, row.birthDate,
      row.enrollmentDate, row.typeOfWork, row.totalAmount, row.registeredBy, row.mobileNo, row.branchId,
    ],
    db,
  )
}

export function insertStudent(row: StudentRow & { id: number; registeredBy: number; branchId: number }, db: Db) {
  return execute(
    `INSERT INTO student
       (StudentID, dateofenroll, traineefirstname, traineemiddlename, traineelasttname, relation_swd, birthdate,
        mobileno, address_permenant, address_temporoffice, bloodgroup, idmark, edu_qualification, age, rdlddl,
        email, BranchId, RegisteredBy, inwardid)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      row.id, row.enrollmentDate, row.firstName, row.middleName, row.lastName, row.relation, row.birthDate,
      row.mobileNo, row.permanentAddress, row.temporaryAddress, row.bloodGroup, row.identificationMark,
      row.qualification, row.age, row.rdlDdl, row.email, row.branchId, row.registeredBy, row.inwardId,
    ],
    db,
  )
}

export function insertStudentEnrollDetails(row: StudentRow & { id: number; branchId: number }, db: Db) {
  return execute(
    `INSERT INTO studentenrolldetails
       (StudentEnrollID, InwardID, formno, prev_lic, prev_lic_no, prev_lic_class, prev_lic_issuedate,
        prev_lic_expirydate, learninglicno, learninglic_issuedate, learninglic_expirydate, typeofvehical,
        classofvehical, transportornon, acceptedby, otherclass, permanentlic_issued, learninglic_issed, BranchID,
        accepteDate)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, -1, ?, ?, ?, ?, 'N', 'N', ?, NOW())`,
    [
      row.id, row.inwardId, row.formNo, row.previousLicence, row.previousLicenceNo, row.previousLicenceClass,
      row.previousLicenceIssuedOn, row.previousLicenceExpiresOn, row.learningLicenceNo, row.learningLicenceIssuedOn,
      row.learningLicenceExpiresOn, row.classes, row.transportOrNon, row.acceptedBy, row.otherClass, row.branchId,
    ],
    db,
  )
}

/** Edit (old sp_CashInward_Update): the student's details and total fees; payments are untouched */
export function updateStudentInward(row: StudentRow, db: Db) {
  return execute(
    `UPDATE cashinward
     SET Firstname = ?, Middlename = ?, Lastname = ?, Address1 = ?, Phoneno = ?, Birthdate = ?, Dateofwork = ?,
         TypeOfWork = ?, TotalAmount = ?, Phone2 = ?
     WHERE InwardId = ? AND IsStudentOrVehicle = 1`,
    [
      row.firstName, row.middleName, row.lastName, row.permanentAddress, row.mobileNo, row.birthDate,
      row.enrollmentDate, row.typeOfWork, row.totalAmount, row.mobileNo, row.inwardId,
    ],
    db,
  )
}

/** Edit (old sp_student_Update) */
export function updateStudent(row: StudentRow, db: Db) {
  return execute(
    `UPDATE student
     SET dateofenroll = ?, traineefirstname = ?, traineemiddlename = ?, traineelasttname = ?, relation_swd = ?,
         birthdate = ?, mobileno = ?, address_permenant = ?, address_temporoffice = ?, bloodgroup = ?, idmark = ?,
         edu_qualification = ?, age = ?, rdlddl = ?, email = ?
     WHERE inwardid = ?`,
    [
      row.enrollmentDate, row.firstName, row.middleName, row.lastName, row.relation, row.birthDate, row.mobileNo,
      row.permanentAddress, row.temporaryAddress, row.bloodGroup, row.identificationMark, row.qualification,
      row.age, row.rdlDdl, row.email, row.inwardId,
    ],
    db,
  )
}

/** Edit (old sp_StudentEnrollDetails_Update). Returns the result so a missing row can be added instead. */
export function updateStudentEnrollDetails(row: StudentRow, db: Db) {
  return execute(
    `UPDATE studentenrolldetails
     SET formno = ?, prev_lic = ?, prev_lic_no = ?, prev_lic_class = ?, prev_lic_issuedate = ?, prev_lic_expirydate = ?,
         learninglicno = ?, learninglic_issuedate = ?, learninglic_expirydate = ?, classofvehical = ?,
         transportornon = ?, acceptedby = ?, otherclass = ?
     WHERE InwardID = ?`,
    [
      row.formNo, row.previousLicence, row.previousLicenceNo, row.previousLicenceClass, row.previousLicenceIssuedOn,
      row.previousLicenceExpiresOn, row.learningLicenceNo, row.learningLicenceIssuedOn, row.learningLicenceExpiresOn,
      row.classes, row.transportOrNon, row.acceptedBy, row.otherClass, row.inwardId,
    ],
    db,
  )
}

/** Whether a `student` row exists for the inward ID; `lock` holds it until the transaction ends */
export async function studentExists(inwardId: number, db: Db, lock = false) {
  const row = await queryOne<{ id: number }>(
    `SELECT StudentID AS id FROM student WHERE inwardid = ? LIMIT 1${lock ? ' FOR UPDATE' : ''}`,
    [inwardId],
    db,
  )
  return row !== null
}

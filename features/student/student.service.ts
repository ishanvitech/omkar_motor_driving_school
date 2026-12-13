import 'server-only'
import dayjs from 'dayjs'
import { MESSAGES } from '@/lib/actions/action-result'
import { AppError, notFoundError } from '@/lib/actions/app-error'
import { transaction } from '@/lib/db/query'
import { findPayments, insertPayment, lockNextPaymentId } from '@/features/inward-payment/inward-payment.repository'
import { money, sumPayments } from '@/features/inward-payment/inward-payment.service'
import { LEARNING_LICENCE_ID } from '@/features/licence-entry/licence-entry.constants'
import { insertLicenceEntry, lockNextLicenceEntryId } from '@/features/licence-entry/licence-entry.repository'
import { findStudentEntry } from '@/features/student-receipt/student-receipt.repository'
import { findUserBranchId } from '@/features/user/user.repository'
import { lockNextInwardId } from '@/features/vehicle-work/vehicle-work.repository'
import { STUDENT_LIMITS, type SaveStudentInput, type UpdateStudentInput } from './student.schema'
import {
  countStudents,
  findFirstNames,
  findLastNames,
  findMiddleNames,
  findStudentByInwardId,
  findStudentPage,
  searchStudents,
  insertStudent,
  insertStudentEnrollDetails,
  insertStudentInward,
  lockNextStudentEnrollId,
  lockNextStudentId,
  studentExists,
  updateStudent,
  updateStudentEnrollDetails,
  updateStudentInward,
  type StoredStudent,
  type StudentRow,
  type StudentSearchFilters,
} from './student.repository'
import type { StudentNameOptions, StudentPage, StudentRecord } from './student.types'

// Search Student. The schema has already trimmed the names; inner spaces are collapsed here so they
// compare like the normalised database values.

const collapse = (value: string | undefined | null) => value?.replace(/\s+/g, ' ').trim() || null

/** For the First name dropdown, loaded with the page */
export function listStudentFirstNames() {
  return findFirstNames()
}

/** Middle names for a first name; last names for that first name (and middle name, if chosen) */
export async function getStudentNameOptions(firstName: string, middleName?: string | null): Promise<StudentNameOptions> {
  const first = collapse(firstName) as string
  const middle = collapse(middleName)
  const [middleNames, lastNames] = await Promise.all([findMiddleNames(first), findLastNames(first, middle)])
  return { middleNames, lastNames }
}

export function findStudents(filters: StudentSearchFilters) {
  return searchStudents({
    firstName: collapse(filters.firstName) as string,
    middleName: collapse(filters.middleName),
    lastName: collapse(filters.lastName),
    birthDate: filters.birthDate || null,
  })
}

// Old rows store a missing phone as 0 or -1
const phone = (value: number | string | null) => (value !== null && Number(value) > 0 ? String(value) : '')

/** One page of the students table, newest first; the search matches name, mobile no., inward ID or LLR no. */
export async function listStudents(search: string, pageIndex: number, pageSize: number): Promise<StudentPage> {
  const text = collapse(search)
  const [rows, total] = await Promise.all([findStudentPage(text, pageIndex * pageSize, pageSize), countStudents(text)])
  return {
    rows: rows.map((row) => ({ ...row, fullName: row.fullName.toUpperCase(), mobileNo: phone(row.mobileNo) })),
    total,
  }
}

const LICENCE_TYPES: Record<string, StudentRecord['licenceType']> = { Transport: 'Transport', NonTransport: 'Non Transport' }

function toStudentRecord(row: StoredStudent): StudentRecord {
  return {
    ...row,
    rdlDdl: row.rdlDdl === 'Yes',
    mobileNo: phone(row.mobileNo),
    age: row.age !== null && Number(row.age) > 0 ? Number(row.age) : null,
    hasPreviousLicence: row.previousLicence === 'Yes',
    totalAmount: Number(row.totalAmount ?? 0),
    paidAmount: Number(row.paidAmount ?? 0),
    // The other class is stored at the end of the list too; it has its own field
    classes: row.classes.split(',').map((name) => name.trim()).filter((name) => name && name !== row.otherClass),
    licenceType: LICENCE_TYPES[row.licenceType] ?? '',
  }
}

/** The student registered under this inward ID, or null when there is none */
export async function getStudent(inwardId: number): Promise<StudentRecord | null> {
  const row = await findStudentByInwardId(inwardId)
  return row ? toStudentRecord(row) : null
}

// ── Saving a student (old StudentRegistration.aspx btnSave_Click / btnUpdate_Click) ──

/** The form's values in their stored form */
function toStudentRow(input: SaveStudentInput, inwardId: number): StudentRow {
  const hasPrevious = input.hasPreviousLicence === 'Yes'
  const otherClass = input.otherClass.trim()
  const ticked = input.classes.filter((name) => name !== otherClass)
  return {
    inwardId,
    enrollmentDate: input.enrollmentDate,
    firstName: input.firstName,
    middleName: input.middleName,
    lastName: input.lastName,
    relation: input.relation,
    mobileNo: Number(input.mobileNo),
    birthDate: input.birthDate,
    // Whole years on the day of enrollment
    age: dayjs(input.enrollmentDate).diff(input.birthDate, 'year'),
    permanentAddress: input.permanentAddress,
    temporaryAddress: input.temporaryAddress,
    email: input.email,
    bloodGroup: input.bloodGroup,
    identificationMark: input.identificationMark,
    qualification: input.qualification,
    rdlDdl: input.rdlDdl ? 'Yes' : '',
    typeOfWork: ticked.join(','),
    totalAmount: money(input.totalAmount),
    previousLicence: hasPrevious ? 'Yes' : 'No',
    previousLicenceNo: hasPrevious ? input.previousLicenceNo : '',
    previousLicenceClass: hasPrevious ? input.previousLicenceClass : '',
    previousLicenceIssuedOn: hasPrevious ? input.previousLicenceIssuedOn : null,
    previousLicenceExpiresOn: hasPrevious ? input.previousLicenceExpiresOn : null,
    learningLicenceNo: input.learningLicenceNo,
    learningLicenceIssuedOn: input.learningLicenceIssuedOn,
    learningLicenceExpiresOn: input.learningLicenceExpiresOn,
    formNo: hasPrevious ? 8 : 4,
    classes: [...ticked, otherClass].filter(Boolean).join(','),
    otherClass,
    transportOrNon: input.licenceType === 'Non Transport' ? 'NonTransport' : input.licenceType,
    acceptedBy: input.acceptedBy,
  }
}

function checkClassesFit(row: StudentRow) {
  if (row.classes.length > STUDENT_LIMITS.classes) {
    throw new AppError('VALIDATION', MESSAGES.validation, { classes: 'Too many classes selected.' })
  }
}

/** Registers a student and returns their new inward ID */
export async function createStudent(input: SaveStudentInput, userId: number): Promise<number> {
  return transaction(async (db) => {
    const inwardId = await lockNextInwardId(db)
    const row = toStudentRow(input, inwardId)
    checkClassesFit(row)
    const branchId = (await findUserBranchId(userId, db)) ?? 0

    await insertStudentInward({ ...row, registeredBy: userId, branchId }, db)
    // The first payment is dated today, as before
    const paid = money(input.paidAmount)
    if (paid > 0) {
      const paymentId = await lockNextPaymentId(db)
      await insertPayment(
        { id: paymentId, inwardId, amount: paid, receivedOn: dayjs().format('YYYY-MM-DD'), receivedBy: userId, branchId },
        db,
      )
    }
    await insertStudent({ ...row, id: await lockNextStudentId(db), registeredBy: userId, branchId }, db)
    await insertStudentEnrollDetails({ ...row, id: await lockNextStudentEnrollId(db), branchId }, db)

    // A learning licence given at registration is also a licence entry, as on Licence Entry
    if (row.learningLicenceNo && row.learningLicenceIssuedOn && row.learningLicenceExpiresOn) {
      await insertLicenceEntry(
        {
          id: await lockNextLicenceEntryId(db),
          inwardId,
          licenceTypeId: LEARNING_LICENCE_ID,
          branchId,
          licenceNo: row.learningLicenceNo,
          issueDate: row.learningLicenceIssuedOn,
          expiryDate: row.learningLicenceExpiresOn,
          classes: row.typeOfWork,
          entryDate: row.enrollmentDate,
        },
        db,
      )
    }
    return inwardId
  })
}

/** Saves changes to a registered student. The payments aren't changed here (see Receipt From Student). */
export async function updateStudentRecord(input: UpdateStudentInput, userId: number): Promise<void> {
  await transaction(async (db) => {
    const entry = await findStudentEntry(input.inwardId, db, true)
    if (!entry || !(await studentExists(input.inwardId, db, true))) {
      throw notFoundError(`No student is registered with inward ID ${input.inwardId}. They may have been removed.`)
    }
    const row = toStudentRow(input, input.inwardId)
    checkClassesFit(row)

    const paid = sumPayments(await findPayments(input.inwardId, db, true))
    if (row.totalAmount < paid) {
      throw new AppError('VALIDATION', MESSAGES.validation, {
        totalAmount: `Total amount cannot be less than the ${paid} already paid.`,
      })
    }

    await updateStudentInward(row, db)
    await updateStudent(row, db)
    // Some old students have no enrolment row; one is added for them
    const { affectedRows } = await updateStudentEnrollDetails(row, db)
    if (affectedRows === 0) {
      const branchId = (await findUserBranchId(userId, db)) ?? 0
      await insertStudentEnrollDetails({ ...row, id: await lockNextStudentEnrollId(db), branchId }, db)
    }
  })
}

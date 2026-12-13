'use server'

import { actionFailure, actionSuccess, MESSAGES, type ActionResult } from '@/lib/actions/action-result'
import { runAction } from '@/lib/actions/run-action'
import { getAdminSession } from '@/lib/auth/session'
import {
  saveStudentSchema,
  searchStudentsSchema,
  studentListSchema,
  studentLookupSchema,
  studentNameOptionsSchema,
  updateStudentSchema,
} from './student.schema'
import {
  createStudent,
  findStudents,
  getStudent,
  getStudentNameOptions,
  listStudents,
  updateStudentRecord,
} from './student.service'
import { SEARCH_LIMIT } from './student.repository'
import type { StudentNameOptions, StudentPage, StudentSearchResult } from './student.types'

// Server Actions for the Search Student and Student Registration pages

/** Fills the Middle / Last name dropdowns after a first (or middle) name is chosen */
export async function loadStudentNameOptions(input: unknown): Promise<ActionResult<StudentNameOptions>> {
  return runAction(
    input,
    { name: 'student.nameOptions', schema: studentNameOptionsSchema },
    async ({ firstName, middleName }) => actionSuccess('', await getStudentNameOptions(firstName, middleName)),
  )
}

export async function searchStudents(input: unknown): Promise<ActionResult<StudentSearchResult[]>> {
  return runAction(input, { name: 'student.search', schema: searchStudentsSchema }, async (filters) => {
    const students = await findStudents({
      firstName: filters.firstName,
      middleName: filters.middleName ?? null,
      lastName: filters.lastName ?? null,
      birthDate: filters.birthDate ?? null,
    })
    const count = students.length
    const message =
      count === 0
        ? 'No students match your search.'
        : count >= SEARCH_LIMIT
          ? `Showing the first ${SEARCH_LIMIT} students. Add a middle or last name to narrow the search.`
          : `${count} student${count === 1 ? '' : 's'} found.`
    return actionSuccess(message, students)
  })
}

/** A page of the Student Registration table */
export async function loadStudentPage(input: unknown): Promise<ActionResult<StudentPage>> {
  return runAction(input, { name: 'student.list', schema: studentListSchema }, async ({ search, pageIndex, pageSize }) =>
    actionSuccess('', await listStudents(search, pageIndex, pageSize)),
  )
}

/** Whether a student is registered under the inward ID typed on the Student Registration form */
export async function lookUpStudent(input: unknown): Promise<ActionResult<{ inwardId: number } | null>> {
  return runAction(input, { name: 'student.lookup', schema: studentLookupSchema }, async ({ inwardId }) => {
    const student = await getStudent(inwardId)
    return student
      ? actionSuccess(`Student ${inwardId} found.`, { inwardId })
      : actionSuccess(`No student is registered with inward ID ${inwardId}.`, null)
  })
}

const fullName = (values: { firstName: string; middleName: string; lastName: string }) =>
  [values.firstName, values.middleName, values.lastName].filter(Boolean).join(' ')

/** Student Registration: Save. Returns the new inward ID. */
export async function saveStudent(input: unknown): Promise<ActionResult<{ inwardId: number }>> {
  return runAction(input, { name: 'student.create', schema: saveStudentSchema }, async (values) => {
    const session = await getAdminSession()
    if (!session) return actionFailure('UNAUTHORIZED', MESSAGES.unauthorized)
    const inwardId = await createStudent(values, session.userId)
    return actionSuccess(`Student "${fullName(values)}" registered with inward ID ${inwardId}.`, { inwardId })
  })
}

/** Edit Student: Update */
export async function updateStudent(input: unknown): Promise<ActionResult<{ inwardId: number }>> {
  return runAction(input, { name: 'student.update', schema: updateStudentSchema }, async (values) => {
    const session = await getAdminSession()
    if (!session) return actionFailure('UNAUTHORIZED', MESSAGES.unauthorized)
    await updateStudentRecord(values, session.userId)
    return actionSuccess(`Student "${fullName(values)}" updated successfully.`, { inwardId: values.inwardId })
  })
}

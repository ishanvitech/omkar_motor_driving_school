import { connection } from 'next/server'
import { STUDENT_PAGE_SIZES } from '@/features/student/student.schema'
import { listStudents } from '@/features/student/student.service'
import { StudentsPage } from './students-page'

export default async function StudentRegistrationPage() {
  // Read on every request, not once at build time
  await connection()

  // If the first page can't be loaded the page still renders and the table explains the problem
  let firstPage = null
  try {
    firstPage = await listStudents('', 0, STUDENT_PAGE_SIZES[0])
  } catch (error) {
    console.error('[studentRegistration.listStudents]', error)
  }

  return <StudentsPage firstPage={firstPage} />
}

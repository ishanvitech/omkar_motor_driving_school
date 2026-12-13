import { connection } from 'next/server'
import { listStudentFirstNames } from '@/features/student/student.service'
import { SearchStudentForm } from './search-student-form'

export default async function SearchStudentPage() {
  // Read on every request, not once at build time
  await connection()

  // The form still renders if the names can't be loaded; the dropdown explains the problem
  let firstNames: string[] = []
  let firstNamesError: string | null = null
  try {
    firstNames = await listStudentFirstNames()
  } catch (error) {
    console.error('[searchStudent.listStudentFirstNames]', error)
    firstNamesError = 'Could not load the student names. Please reload the page.'
  }

  return <SearchStudentForm firstNames={firstNames} firstNamesError={firstNamesError} />
}

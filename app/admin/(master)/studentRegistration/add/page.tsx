import { connection } from 'next/server'
import { listTypesOfWork } from '@/features/type-of-work/type-of-work.service'
import { StudentRegistrationForm } from '../student-registration-form'

export default async function AddStudentPage() {
  // Read on every request, not once at build time
  await connection()

  // The student types of work are the licence classes ("MOTOR CYCLE WITH GEAR", …).
  // The form still renders if they can't be loaded; the class list explains the problem.
  let classes: string[] = []
  let classesError: string | null = null
  try {
    classes = (await listTypesOfWork('Student')).map((work) => work.name)
  } catch (error) {
    console.error('[studentRegistration.listTypesOfWork]', error)
    classesError = 'Could not load the classes of vehicle. Please reload the page.'
  }

  return <StudentRegistrationForm classes={classes} classesError={classesError} />
}

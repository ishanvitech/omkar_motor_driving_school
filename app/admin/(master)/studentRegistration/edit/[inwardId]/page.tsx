import Link from 'next/link'
import { connection } from 'next/server'
import { getStudent } from '@/features/student/student.service'
import { AVAILABLE_STUDENT_FORM_IDS } from '@/features/student-forms/student-forms.registry'
import { listTypesOfWork } from '@/features/type-of-work/type-of-work.service'
import { StudentRegistrationForm } from '../../student-registration-form'

async function loadClasses() {
  // The form still renders if the classes can't be loaded; the class list explains the problem
  try {
    return { classes: (await listTypesOfWork('Student')).map((work) => work.name), classesError: null }
  } catch (error) {
    console.error('[studentRegistration.listTypesOfWork]', error)
    return { classes: [], classesError: 'Could not load the classes of vehicle. Please reload the page.' }
  }
}

export default async function EditStudentPage({ params }: { params: Promise<{ inwardId: string }> }) {
  // Read on every request, not once at build time
  await connection()

  const { inwardId } = await params
  // If the student can't be read, error.tsx explains
  const [student, lists] = await Promise.all([
    /^\d{1,15}$/.test(inwardId) ? getStudent(Number(inwardId)) : null,
    loadClasses(),
  ])

  if (!student) {
    return (
      <div role="alert" className="mt-6 rounded-2xl bg-background p-8 text-center">
        <h1 className="font-heading text-xl font-bold">Student not found</h1>
        <p className="mt-2 text-sm text-muted-foreground">No student is registered with inward ID {inwardId}.</p>
        <Link href="/admin/studentRegistration" className="mt-5 inline-block text-sm font-medium text-primary hover:underline">
          Back to students
        </Link>
      </div>
    )
  }

  // The key gives another student a fresh form
  return (
    <StudentRegistrationForm key={student.inwardId} {...lists} student={student} availableFormIds={AVAILABLE_STUDENT_FORM_IDS} />
  )
}

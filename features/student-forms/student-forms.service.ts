import 'server-only'
import dayjs from 'dayjs'
import { getCompanyName } from '@/features/company/company.service'
import { getStudent } from '@/features/student/student.service'
import { resolveBlocks } from '@/features/vehicle-forms/vehicle-forms.service'
import type { ResolvedForm } from '@/features/vehicle-forms/vehicle-forms.types'
import { STUDENT_FORMS } from './student-forms.registry'

export type LoadStudentFormResult =
  | { status: 'ok'; form: ResolvedForm }
  | { status: 'unknown-form' }
  | { status: 'unknown-student' }

/** The form filled in with the student's values. `inwardId` is as in the URL. A database failure is thrown. */
export async function loadStudentForm(formId: string, inwardId: string): Promise<LoadStudentFormResult> {
  const definition = STUDENT_FORMS.get(formId)
  if (!definition) return { status: 'unknown-form' }
  if (!/^\d{1,15}$/.test(inwardId)) return { status: 'unknown-student' }

  const [student, companyName] = await Promise.all([getStudent(Number(inwardId)), getCompanyName()])
  if (!student) return { status: 'unknown-student' }

  const blocks = definition.blocks({ student, companyName, today: dayjs().format('DD/MM/YYYY') })
  return {
    status: 'ok',
    form: {
      name: definition.name,
      fileName: `${definition.name} - ${student.inwardId}`.replace(/[\\/:*?"<>|]/g, '-'),
      // The values are already plain strings, so there are no value functions to read
      blocks: resolveBlocks(blocks, () => ''),
    },
  }
}

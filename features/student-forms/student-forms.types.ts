import type { StudentRecord } from '@/features/student/student.types'
import type { FormBlock } from '@/features/vehicle-forms/vehicle-forms.types'

// The student forms use the vehicle forms' blocks, screen sheet and PDF / Word / Excel export.
// Their values are worked out up front from the student (see student-form-values.ts), so a
// definition is a function from the context to its blocks.

export interface StudentFormContext {
  student: StudentRecord
  companyName: string
  /** Today as 'DD/MM/YYYY' */
  today: string
}

export interface StudentFormDefinition {
  /** As in the URL, e.g. 'form-2' */
  id: string
  /** As in the Forms panel and the file name, e.g. 'Form2' */
  name: string
  blocks: (ctx: StudentFormContext) => FormBlock[]
}

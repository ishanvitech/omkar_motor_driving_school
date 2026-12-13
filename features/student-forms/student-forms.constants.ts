// The forms listed in the Student Registration "Forms" panel. Safe for client components.
// A form opens only once its definition is added to STUDENT_FORMS (student-forms.registry.ts).

export const STUDENT_FORM_LINKS = [
  { id: 'form-1', name: 'Form1' },
  { id: 'form-2', name: 'Form2' },
  { id: 'form-8', name: 'Form4 Or Form8' },
  { id: 'rdl-ddl', name: 'RDL/DDL' },
  { id: 'form-5', name: 'Form5' },
  { id: 'badge', name: 'Badge Form' },
  { id: 'form-14', name: 'Form14' },
  { id: 'flcon', name: 'FLCON' },
  { id: 'licence-noc', name: 'Licence NOC' },
] as const

/** The page a form opens in: /admin/studentRegistration/forms/form-2/10002 */
export const studentFormPath = (formId: string, inwardId: number | string) =>
  `/admin/studentRegistration/forms/${formId}/${inwardId}`

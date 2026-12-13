import { form1, form14, form2, form5, form8 } from './forms/licence-forms'
import { badgeForm, flcon, licenceNoc, rdlDdl } from './forms/rto-forms'
import type { StudentFormDefinition } from './student-forms.types'

// Every student form that can be opened. To add one: write its definition in forms/ and list it here;
// its id must match the one in STUDENT_FORM_LINKS (student-forms.constants.ts).

const FORMS: StudentFormDefinition[] = [form1, form2, form8, rdlDdl, form5, badgeForm, form14, flcon, licenceNoc]

export const STUDENT_FORMS: ReadonlyMap<string, StudentFormDefinition> = new Map(FORMS.map((form) => [form.id, form]))

/** Ids of the forms that are built, for the Forms panel */
export const AVAILABLE_STUDENT_FORM_IDS = FORMS.map((form) => form.id)

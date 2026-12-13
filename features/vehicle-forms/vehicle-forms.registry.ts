import { form20 } from './forms/form-20'
import { form25, form26, form27 } from './forms/form-25-26-27'
import { form28, form29, form30 } from './forms/form-28-29-30'
import { form33, form35, form46, form48 } from './forms/form-33-35-46-48'
import { cfra, formCrTem, formFt } from './forms/cfra-crtem-ft'
import {
  formCrti,
  formNcrb,
  formNcrbII,
  formPcopa,
  formPgdca,
  formRma,
  formRpad,
  formTax,
  letterOfAuthority,
  vehicleEntryReport,
} from './forms/office-letters'
import { ftSubmission, naharkat, policeReport, rikshaw, temporaryPermit, toSubmission, vahanTapasani } from './forms/marathi-forms'
import type { VehicleFormDefinition } from './vehicle-forms.types'

// Every form that can be opened. To add one: write its definition in forms/ and list it here;
// its id must match the one in VEHICLE_FORM_LINKS (vehicle-forms.constants.ts).

const FORMS: VehicleFormDefinition[] = [
  form20,
  form25,
  form26,
  form27,
  form28,
  form29,
  form30,
  form33,
  form35,
  form46,
  form48,
  cfra,
  formCrTem,
  formFt,
  formNcrb,
  formPgdca,
  formRpad,
  temporaryPermit,
  letterOfAuthority,
  formNcrbII,
  formRma,
  formTax,
  ftSubmission,
  toSubmission,
  naharkat,
  policeReport,
  vahanTapasani,
  vehicleEntryReport,
  formCrti,
  rikshaw,
  formPcopa,
]

export const VEHICLE_FORMS: ReadonlyMap<string, VehicleFormDefinition> = new Map(FORMS.map((form) => [form.id, form]))

/** Ids of the forms that are built, for the Forms panel */
export const AVAILABLE_VEHICLE_FORM_IDS = FORMS.map((form) => form.id)

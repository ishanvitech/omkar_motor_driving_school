// The forms listed in the Vehicle Master "Forms" panel. Safe for client components.
// A form opens only once its definition is added to VEHICLE_FORMS (vehicle-forms.registry.ts).

export const VEHICLE_FORM_LINKS = [
  { id: 'form-20', name: 'Form 20' },
  { id: 'form-25', name: 'Form 25' },
  { id: 'form-26', name: 'Form 26' },
  { id: 'form-27', name: 'Form 27' },
  { id: 'form-28', name: 'Form 28' },
  { id: 'form-29', name: 'Form 29' },
  { id: 'form-30', name: 'Form 30' },
  { id: 'form-33', name: 'Form 33' },
  { id: 'form-35', name: 'Form 35' },
  { id: 'form-46', name: 'Form 46' },
  { id: 'form-48', name: 'Form 48' },
  { id: 'cfra', name: 'CFRA' },
  { id: 'form-cr-tem', name: 'Form CR Tem' },
  { id: 'ft', name: 'FT' },
  { id: 'ncrb', name: 'NCRB' },
  { id: 'pgdca', name: 'PGDCA' },
  { id: 'rpad', name: 'RPAD' },
  { id: 'tp', name: 'TP' },
  { id: 'letter-of-authority', name: 'Letter of Authority' },
  { id: 'ncrb-ii', name: 'NCRB II' },
  { id: 'rma', name: 'RMA' },
  { id: 'tax', name: 'Tax' },
  { id: 'ft-submission', name: 'FT Submission' },
  { id: 'to-submission', name: 'To Submission' },
  { id: 'naharkat', name: 'NaHarkat' },
  { id: 'police-report', name: 'Police Report' },
  { id: 'vahan-tapasani', name: 'Vahan Tapasani' },
  { id: 'vehicle-entry-report', name: 'Vehicle Entry Report' },
  { id: 'form-crti', name: 'Form CRTI' },
  { id: 'rikshaw', name: 'Rikshaw' },
  { id: 'pcopa', name: 'PCOPA' },
] as const

/** The page a form opens in: /admin/vehicleMaster/forms/form-20/MH14KA-4884 */
export const vehicleFormPath = (formId: string, vehicleNo: string) =>
  `/admin/vehicleMaster/forms/${formId}/${encodeURIComponent(vehicleNo)}`

export type VehicleFormFormat = 'pdf' | 'docx' | 'xlsx'
export const VEHICLE_FORM_FORMATS: readonly VehicleFormFormat[] = ['pdf', 'docx', 'xlsx']

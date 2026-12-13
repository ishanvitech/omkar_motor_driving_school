import type { VehicleRecord } from '@/features/vehicle/vehicle.types'

// A printable vehicle form (Form 20, Form 29, ...) is described once as a list of blocks.
// resolveForm() fills in the values, and every output (screen, PDF, Word, Excel) is drawn
// from that same resolved list, so the four always match.

/** What a form's values are read from */
export interface FormContext {
  vehicle: VehicleRecord
  /** Today as 'DD/MM/YYYY' */
  today: string
  companyName: string
  /** Name of the vehicle's tax type (taxmaster), '' when none is set */
  taxTypeName: string
}

/** Text taken from the context; '' leaves a blank to be filled in by hand */
export type FormValue = (ctx: FormContext) => string
export type Text = string | FormValue

/** A filled-in value inside running text: bold, on a dotted line at least `width` characters long */
export interface FieldPart {
  field: Text
  width?: number
}
/** Plain text, a value printed as plain text, or a field */
export type Part = string | FormValue | FieldPart

export type Align = 'left' | 'center' | 'right'
export type Size = 'sm' | 'md' | 'lg' | 'xl'

export type FormBlock =
  /** A paragraph of text and fields; '\n' starts a new line */
  | { kind: 'text'; parts: Part[]; align?: Align; bold?: boolean; size?: Size; indent?: number; underline?: boolean }
  /** Questions and answers in two columns, each answer on a dotted line */
  | { kind: 'rows'; rows: { label: string; value?: Text }[]; labelWidth?: number }
  /** A grid; widths are percentages. Fields in cells are bold. `shadedHeader`: bold header on grey. `size`: text size (md). */
  | { kind: 'table'; widths: number[]; header?: string[]; rows: Part[][]; border?: boolean; shadedHeader?: boolean; size?: Size }
  /** Blocks side by side; widths are percentages (equal when left out) */
  | { kind: 'columns'; columns: FormBlock[][]; widths?: number[] }
  /** Caption(s) under the space left for a signature */
  | { kind: 'signature'; lines: string[]; align?: Align }
  /** A full-width line */
  | { kind: 'rule' }
  /** Empty space; size 1 is about one line */
  | { kind: 'spacer'; size?: number }
  /** Starts a new page (PDF, Word and printing; Excel ignores it) */
  | { kind: 'pageBreak' }

export interface VehicleFormDefinition {
  /** As in the URL, e.g. 'form-20' */
  id: string
  /** As in the Forms panel, e.g. 'Form 20' */
  name: string
  blocks: FormBlock[]
}

// ---- After resolveForm(): only plain text left ----

export interface ResolvedPart {
  text: string
  /** A filled-in value: bold, and dotted-underlined in running text */
  field: boolean
}

export type ResolvedBlock =
  | { kind: 'text'; parts: ResolvedPart[]; align: Align; bold: boolean; size: Size; indent: number; underline: boolean }
  | { kind: 'rows'; rows: { label: string; value: string }[]; labelWidth: number }
  | { kind: 'table'; widths: number[]; header: string[] | null; rows: ResolvedPart[][]; border: boolean; shadedHeader: boolean; size: Size }
  | { kind: 'columns'; columns: ResolvedBlock[][]; widths: number[] }
  | { kind: 'signature'; lines: string[]; align: Align }
  | { kind: 'rule' }
  | { kind: 'spacer'; size: number }
  | { kind: 'pageBreak' }

export interface ResolvedForm {
  name: string
  /** File name without extension, e.g. "Form 20 - MH14KA-4884" */
  fileName: string
  blocks: ResolvedBlock[]
  /** Print the pages sideways, for wide tables such as the reports */
  landscape?: boolean
}

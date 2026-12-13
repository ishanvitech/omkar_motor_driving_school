import type { Align, FieldPart, FormBlock, Part, Size, Text } from './vehicle-forms.types'

// Short helpers for writing form definitions:
//   text('I/We ', field(v.ownerName, 30), ' Son/Wife/Daughter of ', field(v.relationName))
//   rows(['1. Class of vehicle', v.vehicleClass], ['5. Colour'])

/** A value on a dotted line; a string is printed as is */
export const field = (value: Text, width = 16): FieldPart => ({ field: value, width })
/** An empty dotted line, to be filled in by hand */
export const blank = (width = 16): FieldPart => ({ field: '', width })

interface TextOptions {
  align?: Align
  bold?: boolean
  size?: Size
  indent?: number
  underline?: boolean
}

export const text = (...parts: Part[]): FormBlock => ({ kind: 'text', parts })
export const styled = (options: TextOptions, ...parts: Part[]): FormBlock => ({ kind: 'text', parts, ...options })
export const center = (...parts: Part[]): FormBlock => ({ kind: 'text', parts, align: 'center' })
export const right = (...parts: Part[]): FormBlock => ({ kind: 'text', parts, align: 'right' })
export const bold = (...parts: Part[]): FormBlock => ({ kind: 'text', parts, bold: true })
export const indented = (...parts: Part[]): FormBlock => ({ kind: 'text', parts, indent: 1 })
/** Bold, centred, larger: the form's name */
export const title = (value: string, size: Size = 'lg'): FormBlock => ({ kind: 'text', parts: [value], align: 'center', bold: true, size })
/** Bold and centred: a heading inside the form */
export const heading = (value: string): FormBlock => ({ kind: 'text', parts: [value], align: 'center', bold: true })
export const small = (...parts: Part[]): FormBlock => ({ kind: 'text', parts, size: 'sm' })

/** [label, value] pairs; a pair without a value is a blank line */
export const rows = (...items: [label: string, value?: Text][]): FormBlock => ({
  kind: 'rows',
  rows: items.map(([label, value]) => ({ label, value })),
})
export const rowsWidth = (labelWidth: number, ...items: [label: string, value?: Text][]): FormBlock => ({
  kind: 'rows',
  labelWidth,
  rows: items.map(([label, value]) => ({ label, value })),
})

export const table = (options: { widths: number[]; header?: string[]; border?: boolean }, ...cells: Part[][]): FormBlock => ({
  kind: 'table',
  rows: cells,
  border: options.border ?? true,
  widths: options.widths,
  header: options.header,
})

export const columns = (widths: number[] | undefined, ...cols: FormBlock[][]): FormBlock => ({ kind: 'columns', columns: cols, widths })

export const signature = (lines: string | string[], align: Align = 'right'): FormBlock => ({
  kind: 'signature',
  lines: typeof lines === 'string' ? [lines] : lines,
  align,
})

export const rule: FormBlock = { kind: 'rule' }
export const spacer = (size = 1): FormBlock => ({ kind: 'spacer', size })
export const pageBreak: FormBlock = { kind: 'pageBreak' }

import 'server-only'
import ExcelJS from 'exceljs'
import type { ResolvedBlock, ResolvedForm, ResolvedPart, Size } from '../vehicle-forms.types'

// The form as an Excel sheet, top to bottom: text spans all columns, question rows use two cells,
// tables keep their grid and side-by-side columns are written one after the other.
// Set up to print on A4, one page wide.

const MIN_COLUMNS = 6
const SIZE: Record<Size, number> = { sm: 9, md: 11, lg: 13, xl: 16 }
/** Characters that fit across the merged text width, to estimate wrapped row heights */
const LINE_CHARS = 105

/** The table with the most columns, if any */
function widestTable(blocks: ResolvedBlock[]) {
  let widest: Extract<ResolvedBlock, { kind: 'table' }> | undefined
  for (const block of blocks) {
    if (block.kind === 'table' && block.widths.length > (widest?.widths.length ?? 0)) widest = block
  }
  return widest
}

export async function renderFormXlsx(form: ResolvedForm): Promise<Buffer> {
  const workbook = new ExcelJS.Workbook()
  const sheet = workbook.addWorksheet(form.name.replace(/[\\/?*[\]:]/g, ' ').slice(0, 31), {
    pageSetup: { paperSize: 9, orientation: form.landscape ? 'landscape' : 'portrait', fitToPage: true, fitToWidth: 1, fitToHeight: 0 },
  })
  // A table wider than six columns (a report) gets a sheet column per table column, sized from its widths
  const wide = widestTable(form.blocks)
  const COLUMNS = Math.max(MIN_COLUMNS, wide?.widths.length ?? 0)
  sheet.columns =
    wide && wide.widths.length > MIN_COLUMNS
      ? wide.widths.map((w) => ({ width: Math.max(8, Math.round(w * 1.9)) }))
      : Array.from({ length: COLUMNS }, () => ({ width: 17 }))

  /** Cells first..last of a new row merged, with wrapped text */
  const merged = (first: number, last: number, row = sheet.addRow([])) => {
    if (last > first) sheet.mergeCells(row.number, first, row.number, last)
    const cell = row.getCell(first)
    cell.alignment = { wrapText: true, vertical: 'top' }
    return { row, cell }
  }
  const fitHeight = (row: ExcelJS.Row, length: number, chars = LINE_CHARS) => {
    const lines = Math.max(1, Math.ceil(length / chars))
    if (lines > 1) row.height = lines * 15
  }
  const rich = (parts: ResolvedPart[], size: number, bold: boolean): ExcelJS.CellRichTextValue => ({
    richText: parts.map((part) => ({
      text: part.text,
      font: { size, bold: bold || part.field, underline: part.field && part.text.trim() ? true : undefined },
    })),
  })

  const write = (block: ResolvedBlock) => {
    switch (block.kind) {
      case 'text': {
        const { row, cell } = merged(1, COLUMNS)
        cell.value = rich(block.parts, SIZE[block.size], block.bold)
        cell.alignment = { wrapText: true, vertical: 'top', horizontal: block.align, indent: block.indent * 2 || undefined }
        fitHeight(row, block.parts.reduce((n, p) => n + p.text.length, 0))
        break
      }
      case 'rows':
        for (const item of block.rows) {
          const row = sheet.addRow([])
          const split = block.labelWidth >= 50 ? 4 : 3
          merged(1, split, row).cell.value = item.label
          const value = merged(split + 1, COLUMNS, row).cell
          value.value = item.value
          value.font = { bold: true }
          value.border = { bottom: { style: 'dotted' } }
          fitHeight(row, Math.max(item.label.length, item.value.length * 1.5), 50)
        }
        break
      case 'table': {
        const border = block.border
          ? { top: { style: 'thin' as const }, bottom: { style: 'thin' as const }, left: { style: 'thin' as const }, right: { style: 'thin' as const } }
          : undefined
        const add = (cells: ResolvedPart[], header = false) => {
          const row = sheet.addRow(cells.map((c) => c.text))
          const shaded = header && block.shadedHeader
          // Repeat a shaded header at the top of every printed page
          if (shaded) sheet.pageSetup.printTitlesRow = `${row.number}:${row.number}`
          cells.forEach((c, i) => {
            const cell = row.getCell(i + 1)
            cell.font = { bold: c.field || shaded, size: SIZE[block.size] }
            if (shaded) cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFD9D9D9' } }
            cell.alignment = { wrapText: true, vertical: 'top' }
            if (border) cell.border = border
          })
          // Lines in the fullest cell, by how many characters its column holds
          const lines = Math.max(...cells.map((c, i) => Math.ceil(c.text.length / Math.max(1, (sheet.getColumn(i + 1).width ?? 17) - 1))))
          if (lines > 1) row.height = lines * 15
        }
        if (block.header) add(block.header.map((text) => ({ text, field: false })), true)
        block.rows.forEach((row) => add(row))
        break
      }
      case 'columns':
        block.columns.forEach((col) => col.forEach(write))
        break
      case 'signature':
        sheet.addRow([])
        for (const line of block.lines) {
          const { cell } = merged(1, COLUMNS)
          cell.value = line
          cell.alignment = { horizontal: block.align }
        }
        break
      case 'rule':
        merged(1, COLUMNS).cell.border = { bottom: { style: 'thin' } }
        break
      case 'spacer':
        sheet.addRow([])
        break
      case 'pageBreak':
        sheet.lastRow?.addPageBreak()
        break
    }
  }

  form.blocks.forEach(write)
  return Buffer.from(await workbook.xlsx.writeBuffer())
}

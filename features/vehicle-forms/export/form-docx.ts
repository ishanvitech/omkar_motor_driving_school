import 'server-only'
import {
  AlignmentType,
  BorderStyle,
  Document,
  Packer,
  PageBreak,
  PageOrientation,
  ShadingType,
  Paragraph,
  Table,
  TableBorders,
  TableCell,
  TableRow,
  TextRun,
  UnderlineType,
  WidthType,
  type IBorderOptions,
} from 'docx'
import type { Align, ResolvedBlock, ResolvedForm, ResolvedPart, Size } from '../vehicle-forms.types'

// The form as an editable Word (.docx) document, laid out like the on-screen sheet (form-sheet.tsx)

/** Latin text in Arial; Marathi (a "complex script" to Word) in Nirmala UI, which Windows has */
const FONT = { ascii: 'Arial', hAnsi: 'Arial', cs: 'Nirmala UI' }
/** docx sizes are in half-points */
const SIZE: Record<Size, number> = { sm: 16, md: 20, lg: 24, xl: 30 }
const ALIGN: Record<Align, (typeof AlignmentType)[keyof typeof AlignmentType]> = {
  left: AlignmentType.LEFT,
  center: AlignmentType.CENTER,
  right: AlignmentType.RIGHT,
}
const NONE: IBorderOptions = { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' }
const DOTTED: IBorderOptions = { style: BorderStyle.DOTTED, size: 4, color: '555555' }
const SINGLE: IBorderOptions = { style: BorderStyle.SINGLE, size: 4, color: '000000' }
/** A4 width (portrait) or height (landscape) minus the default 1-inch margins, in twips */
const CONTENT_WIDTH = 9026
const LANDSCAPE_CONTENT_WIDTH = 13958

interface RunOptions {
  bold?: boolean
  size?: number
  underline?: boolean
  dotted?: boolean
}

/** Text runs; '\n' becomes a line break */
function runs(value: string, { bold = false, size = SIZE.md, underline = false, dotted = false }: RunOptions = {}) {
  return value.split('\n').map(
    (line, i) =>
      new TextRun({
        text: line,
        break: i > 0 ? 1 : undefined,
        bold,
        boldComplexScript: bold,
        size,
        sizeComplexScript: size,
        font: FONT,
        underline: dotted ? { type: UnderlineType.DOTTED } : underline ? {} : undefined,
      }),
  )
}

const partRuns = (parts: ResolvedPart[], options: RunOptions, underlineFields: boolean) =>
  parts.flatMap((part) => runs(part.text, part.field ? { ...options, bold: true, dotted: underlineFields } : options))

function cell(
  children: (Paragraph | Table)[],
  width: number,
  borders: { top: IBorderOptions; bottom: IBorderOptions; left: IBorderOptions; right: IBorderOptions },
  shaded = false,
) {
  return new TableCell({
    width: { size: width, type: WidthType.DXA },
    borders,
    shading: shaded ? { type: ShadingType.CLEAR, fill: 'D9D9D9', color: 'auto' } : undefined,
    margins: { top: 60, bottom: 40, left: 80, right: 80 },
    children: children.length ? children : [new Paragraph({})],
  })
}

function toElements(block: ResolvedBlock, width = CONTENT_WIDTH): (Paragraph | Table)[] {
  switch (block.kind) {
    case 'text':
      return [
        new Paragraph({
          alignment: ALIGN[block.align],
          indent: block.indent ? { left: block.indent * 360 } : undefined,
          spacing: { after: 80 },
          children: partRuns(block.parts, { bold: block.bold, size: SIZE[block.size], underline: block.underline }, true),
        }),
      ]
    case 'rows': {
      const labelWidth = Math.round((width * block.labelWidth) / 100)
      return [
        new Table({
          width: { size: width, type: WidthType.DXA },
          columnWidths: [labelWidth, width - labelWidth],
          borders: TableBorders.NONE,
          rows: block.rows.map(
            (row) =>
              new TableRow({
                cantSplit: true,
                children: [
                  cell([new Paragraph({ children: runs(row.label) })], labelWidth, { top: NONE, left: NONE, right: NONE, bottom: NONE }),
                  cell([new Paragraph({ children: runs(row.value, { bold: true }) })], width - labelWidth, { top: NONE, left: NONE, right: NONE, bottom: DOTTED }),
                ],
              }),
          ),
        }),
      ]
    }
    case 'table': {
      const widths = block.widths.map((w) => Math.round((width * w) / 100))
      const borders = block.border ? { top: SINGLE, bottom: SINGLE, left: SINGLE, right: SINGLE } : { top: NONE, bottom: NONE, left: NONE, right: NONE }
      const rowOf = (cells: ResolvedPart[], header = false) => {
        const shaded = header && block.shadedHeader
        return new TableRow({
          cantSplit: true,
          // A shaded header is repeated at the top of every page
          tableHeader: shaded || undefined,
          children: cells.map((part, i) =>
            cell([new Paragraph({ children: partRuns([part], { bold: shaded, size: SIZE[block.size] }, false) })], widths[i], borders, shaded),
          ),
        })
      }
      return [
        new Table({
          width: { size: width, type: WidthType.DXA },
          columnWidths: widths,
          borders: TableBorders.NONE,
          rows: [
            ...(block.header ? [rowOf(block.header.map((text) => ({ text, field: false })), true)] : []),
            ...block.rows.map((row) => rowOf(row)),
          ],
        }),
      ]
    }
    case 'columns': {
      const widths = block.widths.map((w) => Math.round((width * w) / 100))
      return [
        new Table({
          width: { size: width, type: WidthType.DXA },
          columnWidths: widths,
          borders: TableBorders.NONE,
          rows: [
            new TableRow({
              children: block.columns.map((col, i) =>
                cell(col.flatMap((b) => toElements(b, widths[i] - 160)), widths[i], { top: NONE, bottom: NONE, left: NONE, right: NONE }),
              ),
            }),
          ],
        }),
      ]
    }
    case 'signature':
      return block.lines.map(
        (line, i) => new Paragraph({ alignment: ALIGN[block.align], spacing: i === 0 ? { before: 600 } : undefined, children: runs(line) }),
      )
    case 'rule':
      return [new Paragraph({ border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: '000000', space: 1 } }, children: [] })]
    case 'spacer':
      return [new Paragraph({ spacing: { after: block.size * 160 }, children: [] })]
    case 'pageBreak':
      return [new Paragraph({ children: [new PageBreak()] })]
  }
}

export function renderFormDocx(form: ResolvedForm): Promise<Buffer> {
  const doc = new Document({
    title: form.fileName,
    sections: [
      {
        properties: form.landscape ? { page: { size: { orientation: PageOrientation.LANDSCAPE } } } : undefined,
        children: form.blocks.flatMap((block) => toElements(block, form.landscape ? LANDSCAPE_CONTENT_WIDTH : CONTENT_WIDTH)),
      },
    ],
  })
  return Packer.toBuffer(doc)
}

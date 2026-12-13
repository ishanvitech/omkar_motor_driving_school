import type { ResolvedBlock, ResolvedForm, ResolvedPart, Size } from '@/features/vehicle-forms/vehicle-forms.types'

// The form on screen and for printing: one A4 sheet per page. The PDF (form-pdf.tsx) and
// Word (form-docx.ts) versions follow the same layout.

const SIZE: Record<Size, string> = { sm: 'text-[11px]', md: 'text-[13px]', lg: 'text-base', xl: 'text-xl' }
const ALIGN = { left: 'text-left', center: 'text-center', right: 'text-right' }

function Parts({ parts, underline = true }: { parts: ResolvedPart[]; underline?: boolean }) {
  return parts.map((part, i) =>
    part.field ? (
      <span key={i} className={`font-bold ${underline ? 'underline decoration-dotted decoration-neutral-500 underline-offset-4' : ''}`}>
        {part.text}
      </span>
    ) : (
      <span key={i}>{part.text}</span>
    ),
  )
}

function Block({ block }: { block: ResolvedBlock }) {
  switch (block.kind) {
    case 'text':
      return (
        <p
          className={`mb-1.5 whitespace-pre-line ${SIZE[block.size]} ${ALIGN[block.align]} ${block.bold ? 'font-bold' : ''} ${block.underline ? 'underline' : ''}`}
          style={{ paddingLeft: `${block.indent * 1.5}em` }}
        >
          <Parts parts={block.parts} />
        </p>
      )
    case 'rows':
      return (
        <table className="my-1 w-full">
          <tbody>
            {block.rows.map((row, i) => (
              <tr key={i} className="break-inside-avoid align-top">
                <td className="pt-1.5 pr-4 whitespace-pre-line" style={{ width: `${block.labelWidth}%` }}>
                  {row.label}
                </td>
                <td className="border-b border-dotted border-neutral-500 pt-1.5 pb-0.5 font-bold whitespace-pre-line">
                  {row.value || '\u00A0'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )
    case 'table': {
      const cell = block.border ? 'border border-black px-1.5 py-1' : 'px-1 py-1'
      return (
        <table className={`my-2 w-full border-collapse ${SIZE[block.size]}`}>
          <colgroup>
            {block.widths.map((width, i) => (
              <col key={i} style={{ width: `${width}%` }} />
            ))}
          </colgroup>
          {block.header && (
            <thead>
              <tr>
                {block.header.map((head, i) => (
                  <th
                    key={i}
                    className={`${cell} text-left align-top whitespace-pre-line ${block.shadedHeader ? 'bg-neutral-300 font-bold' : 'font-normal'}`}
                  >
                    {head}
                  </th>
                ))}
              </tr>
            </thead>
          )}
          <tbody>
            {block.rows.map((row, i) => (
              <tr key={i} className="break-inside-avoid align-top">
                {row.map((part, j) => (
                  <td key={j} className={`${cell} whitespace-pre-line`}>
                    <Parts parts={[part]} underline={false} />
                    {!part.text && '\u00A0'}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      )
    }
    case 'columns':
      return (
        <div className="flex items-start gap-4">
          {block.columns.map((col, i) => (
            <div key={i} style={{ width: `${block.widths[i]}%` }}>
              {col.map((b, j) => (
                <Block key={j} block={b} />
              ))}
            </div>
          ))}
        </div>
      )
    case 'signature':
      return (
        <div className={`mt-10 mb-2 ${ALIGN[block.align]}`}>
          {block.lines.map((line, i) => (
            <p key={i}>{line}</p>
          ))}
        </div>
      )
    case 'rule':
      return <hr className="my-2 border-black" />
    case 'spacer':
      return <div style={{ height: `${block.size * 1.1}em` }} />
    case 'pageBreak':
      return null
  }
}

/** Splits the blocks into pages at each pageBreak */
function toPages(blocks: ResolvedBlock[]) {
  const pages: ResolvedBlock[][] = [[]]
  for (const block of blocks) {
    if (block.kind === 'pageBreak') pages.push([])
    else pages[pages.length - 1].push(block)
  }
  return pages
}

export function FormSheet({ form }: { form: ResolvedForm }) {
  return (
    <div className="flex flex-col items-center gap-6 print:block">
      {toPages(form.blocks).map((page, i) => (
        <section
          key={i}
          // A4 on screen; when printing, the browser's page (set by @page in page.tsx) takes over
          className="min-h-[297mm] w-[210mm] bg-white px-[15mm] py-[12mm] text-[13px] leading-snug text-black shadow-md print:min-h-0 print:w-auto print:p-0 print:shadow-none print:not-last:break-after-page"
          style={{ fontFamily: "Arial, 'Noto Sans Devanagari', sans-serif" }}
        >
          {page.map((block, j) => (
            <Block key={j} block={block} />
          ))}
        </section>
      ))}
    </div>
  )
}

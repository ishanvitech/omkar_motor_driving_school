import 'server-only'
import path from 'node:path'
import { Document, Font, Page, StyleSheet, Text, View, renderToBuffer } from '@react-pdf/renderer'
import type { ResolvedBlock, ResolvedForm, ResolvedPart, Size } from '../vehicle-forms.types'

// The form as an A4 PDF, laid out like the on-screen sheet (form-sheet.tsx)

// Marathi text: Helvetica has no Devanagari, so those characters fall back to Noto Sans Devanagari
const FONTS = path.join(process.cwd(), 'node_modules/@fontsource/noto-sans-devanagari/files')
Font.register({
  family: 'NotoSansDevanagari',
  fonts: [
    { src: path.join(FONTS, 'noto-sans-devanagari-devanagari-400-normal.woff') },
    { src: path.join(FONTS, 'noto-sans-devanagari-devanagari-700-normal.woff'), fontWeight: 700 },
  ],
})
// Wrap whole words only: no "regis-tered" hyphenation
Font.registerHyphenationCallback((word) => [word])

const SIZE: Record<Size, number> = { sm: 7.5, md: 9.5, lg: 12, xl: 15 }

const styles = StyleSheet.create({
  page: { paddingVertical: 32, paddingHorizontal: 42, fontSize: SIZE.md, fontFamily: ['Helvetica', 'NotoSansDevanagari'], lineHeight: 1.3 },
  text: { marginBottom: 4 },
  field: { fontWeight: 700, textDecoration: 'underline', textDecorationStyle: 'dotted', textDecorationColor: '#555' },
  bold: { fontWeight: 700 },
  row: { flexDirection: 'row', paddingTop: 3 },
  rowValue: { flex: 1, fontWeight: 700, minHeight: 14, borderBottomWidth: 0.75, borderBottomStyle: 'dotted', borderBottomColor: '#555', paddingBottom: 2 },
  table: { marginVertical: 5 },
  tr: { flexDirection: 'row' },
  td: { paddingHorizontal: 3, paddingVertical: 2 },
  border: { borderWidth: 0.75, borderColor: '#000', marginLeft: -0.75, marginTop: -0.75 },
  columns: { flexDirection: 'row', gap: 10 },
  signature: { marginTop: 28, marginBottom: 6 },
  shaded: { backgroundColor: '#d9d9d9', fontWeight: 700 },
  rule: { borderBottomWidth: 0.75, borderBottomColor: '#000', marginVertical: 5 },
})

function Parts({ parts, underline = true }: { parts: ResolvedPart[]; underline?: boolean }) {
  return parts.map((part, i) =>
    part.field ? (
      <Text key={i} style={underline ? styles.field : styles.bold}>
        {part.text}
      </Text>
    ) : (
      part.text
    ),
  )
}

function Block({ block }: { block: ResolvedBlock }) {
  switch (block.kind) {
    case 'text':
      return (
        <Text
          style={[
            styles.text,
            { fontSize: SIZE[block.size], textAlign: block.align, paddingLeft: block.indent * 18 },
            block.bold ? styles.bold : {},
            block.underline ? { textDecoration: 'underline' } : {},
          ]}
        >
          <Parts parts={block.parts} />
        </Text>
      )
    case 'rows':
      return (
        <View style={{ marginVertical: 2 }}>
          {block.rows.map((row, i) => (
            <View key={i} style={styles.row} wrap={false}>
              <Text style={{ width: `${block.labelWidth}%`, paddingRight: 10 }}>{row.label}</Text>
              <Text style={styles.rowValue}>{row.value}</Text>
            </View>
          ))}
        </View>
      )
    case 'table': {
      const cell = (width: number) => [styles.td, { width: `${width}%` }, block.border ? styles.border : {}]
      return (
        <View style={[styles.table, { fontSize: SIZE[block.size] }, block.border ? { marginLeft: 0.75, marginTop: 0.75 } : {}]}>
          {block.header && (
            <View style={[styles.tr, block.shadedHeader ? styles.shaded : {}]} wrap={false}>
              {block.header.map((head, i) => (
                <Text key={i} style={cell(block.widths[i])}>
                  {head}
                </Text>
              ))}
            </View>
          )}
          {block.rows.map((row, i) => (
            <View key={i} style={styles.tr} wrap={false}>
              {row.map((part, j) => (
                <Text key={j} style={cell(block.widths[j])}>
                  <Parts parts={[part]} underline={false} />
                  {part.text ? '' : ' '}
                </Text>
              ))}
            </View>
          ))}
        </View>
      )
    }
    case 'columns':
      return (
        <View style={styles.columns}>
          {block.columns.map((col, i) => (
            <View key={i} style={{ width: `${block.widths[i]}%` }}>
              {col.map((b, j) => (
                <Block key={j} block={b} />
              ))}
            </View>
          ))}
        </View>
      )
    case 'signature':
      return (
        <View style={styles.signature} wrap={false}>
          {block.lines.map((line, i) => (
            <Text key={i} style={{ textAlign: block.align }}>
              {line}
            </Text>
          ))}
        </View>
      )
    case 'rule':
      return <View style={styles.rule} />
    case 'spacer':
      return <View style={{ height: block.size * 12 }} />
    case 'pageBreak':
      return <View break />
  }
}

export function renderFormPdf(form: ResolvedForm): Promise<Buffer> {
  return renderToBuffer(
    <Document title={form.fileName}>
      <Page size="A4" orientation={form.landscape ? 'landscape' : 'portrait'} style={styles.page}>
        {form.blocks.map((block, i) => (
          <Block key={i} block={block} />
        ))}
      </Page>
    </Document>,
  )
}

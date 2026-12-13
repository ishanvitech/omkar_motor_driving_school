import 'server-only'
import dayjs from 'dayjs'
import { getCompanyName } from '@/features/company/company.service'
import { getVehicleByStoredNo, listTaxTypes } from '@/features/vehicle/vehicle.service'
import { VEHICLE_FORMS } from './vehicle-forms.registry'
import type {
  FormBlock,
  FormContext,
  Part,
  ResolvedBlock,
  ResolvedForm,
  ResolvedPart,
  Text,
  FormValue,
  VehicleFormDefinition,
} from './vehicle-forms.types'

export type LoadFormResult =
  | { status: 'ok'; form: ResolvedForm }
  | { status: 'unknown-form' }
  | { status: 'unknown-vehicle' }

/** The form filled in with the vehicle's values. A database failure is thrown. */
export async function loadVehicleForm(formId: string, vehicleNo: string): Promise<LoadFormResult> {
  const definition = VEHICLE_FORMS.get(formId)
  if (!definition) return { status: 'unknown-form' }

  const [vehicle, companyName, taxTypes] = await Promise.all([
    getVehicleByStoredNo(vehicleNo),
    getCompanyName(),
    listTaxTypes(),
  ])
  if (!vehicle) return { status: 'unknown-vehicle' }

  const taxTypeName = taxTypes.find((type) => String(type.id) === vehicle.tax)?.name ?? ''
  const ctx: FormContext = { vehicle, companyName, taxTypeName, today: dayjs().format('DD/MM/YYYY') }
  return { status: 'ok', form: resolveForm(definition, ctx) }
}

const NBSP = '\u00A0'

function resolveForm(definition: VehicleFormDefinition, ctx: FormContext): ResolvedForm {
  return {
    name: definition.name,
    fileName: `${definition.name} - ${ctx.vehicle.vehicleNo}`.replace(/[\\/:*?"<>|]/g, '-'),
    blocks: resolveBlocks(definition.blocks, (value) => value(ctx)),
  }
}

/**
 * Blocks with every value filled in, ready for the screen and the PDF / Word / Excel files.
 * `valueOf` reads a value function (the vehicle forms read the vehicle). Also used by the student
 * forms, whose values are already plain strings.
 */
export function resolveBlocks(blocks: FormBlock[], valueOf: (value: FormValue) => string): ResolvedBlock[] {
  const text = (value: Text) => (typeof value === 'function' ? valueOf(value) : value).trim()

  /** A field is padded with non-breaking spaces to its width, so its dotted line has a length even when empty */
  const part = (value: Part, pad: boolean): ResolvedPart => {
    if (typeof value === 'string') return { text: value, field: false }
    if (typeof value === 'function') return { text: valueOf(value), field: false }
    const filled = text(value.field)
    if (!pad) return { text: filled, field: true }
    const width = value.width ?? 16
    return { text: `${NBSP}${filled}${NBSP.repeat(Math.max(1, width - filled.length))}`, field: true }
  }

  const block = (b: FormBlock): ResolvedBlock => {
    switch (b.kind) {
      case 'text':
        return {
          kind: 'text',
          parts: b.parts.map((p) => part(p, true)),
          align: b.align ?? 'left',
          bold: Boolean(b.bold),
          size: b.size ?? 'md',
          indent: b.indent ?? 0,
          underline: Boolean(b.underline),
        }
      case 'rows':
        return { kind: 'rows', labelWidth: b.labelWidth ?? 45, rows: b.rows.map((r) => ({ label: r.label, value: r.value ? text(r.value) : '' })) }
      case 'table':
        return { kind: 'table', widths: b.widths, header: b.header ?? null, border: b.border ?? true, shadedHeader: b.shadedHeader ?? false, size: b.size ?? 'md', rows: b.rows.map((r) => r.map((c) => part(c, false))) }
      case 'columns':
        return {
          kind: 'columns',
          columns: b.columns.map((col) => col.map(block)),
          widths: b.widths ?? b.columns.map(() => 100 / b.columns.length),
        }
      case 'signature':
        return { kind: 'signature', lines: b.lines, align: b.align ?? 'right' }
      case 'spacer':
        return { kind: 'spacer', size: b.size ?? 1 }
      default:
        return b
    }
  }

  return blocks.map(block)
}

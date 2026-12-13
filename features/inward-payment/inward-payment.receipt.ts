import 'server-only'
import { COMPANY_REPORT_ADDRESS } from '@/features/company/company.constants'
import { columns, field, right, rowsWidth, rule, signature, small, spacer, styled, table, text, title } from '@/features/vehicle-forms/form-dsl'
import { formDate } from '@/features/vehicle-forms/form-values'
import { resolveBlocks } from '@/features/vehicle-forms/vehicle-forms.service'
import type { FormBlock, ResolvedForm } from '@/features/vehicle-forms/vehicle-forms.types'
import type { findPayments } from './inward-payment.repository'
import { money, sumPayments } from './inward-payment.service'

// The fee receipt for a `cashinward` entry, as the old system's "Receipt Print" printed it
// (Report/ReceiptReport.rdlc for students, Report/ReceiptFromother.rdlc for vehicles): the school's
// letterhead, the latest receipt number, who paid, every payment so far and the balance.

export interface ReceiptEntry {
  inwardId: number
  firstName: string
  middleName: string
  lastName: string
  address: string
  /** 0 or -1 when none was given */
  phoneNo: string | number | null
  typeOfWork: string
  /** DECIMAL comes back as a string */
  totalAmount: string | number
  /** Printed beside the address on a vehicle's receipt */
  vehicleNo?: string
}

export interface ReceiptOptions {
  entry: ReceiptEntry
  payments: Awaited<ReturnType<typeof findPayments>>
  companyName: string
  /** Printed under the balance; the student receipt has them, the vehicle one doesn't */
  notes?: string[]
}

/** Older records store '.' for a missing name part; treated as empty */
const namePart = (part: string) => (/^[.\s]*$/.test(part) ? '' : part.trim().toUpperCase())
const amount = (value: number | string | null) => money(value).toFixed(2)
const phone = (value: string | number | null) => (value && Number(value) > 0 ? String(value) : '')
/** 'OMKAR MOTOR DRIVING SCHOOL' → 'Omkar Motor Driving School' */
const titleCase = (value: string) => value.toLowerCase().replace(/\b\p{L}/gu, (letter) => letter.toUpperCase())

function receiptBlocks({ entry, payments, companyName, notes = [] }: ReceiptOptions): FormBlock[] {
  const totalAmount = money(entry.totalAmount)
  const balance = money(totalAmount - sumPayments(payments))
  const fullName = [entry.firstName, entry.middleName, entry.lastName].map(namePart).filter(Boolean).join(' ')
  // The receipt number is the latest payment's id, as before
  const receiptNo = payments.length ? String(payments[payments.length - 1].id) : ''
  const isVehicle = entry.vehicleNo !== undefined

  return [
    title(companyName.toUpperCase(), 'lg'),
    styled({ align: 'center', size: 'sm', bold: true }, COMPANY_REPORT_ADDRESS),
    rule,
    columns([50, 50], [text('Receipt No. ', field(receiptNo, 10))], [right('Inward ID. ', field(String(entry.inwardId), 10))]),
    isVehicle
      ? columns(
          [64, 36],
          [rowsWidth(34, ['Name', fullName], ['Address', entry.address])],
          // Level with the address, as before
          [spacer(), rowsWidth(42, ['Vehicle No.', entry.vehicleNo ?? ''])],
        )
      : rowsWidth(22, ['Name', fullName], ['Address', entry.address]),
    rowsWidth(22, ['Mobile No.', phone(entry.phoneNo)], ['Type of Work', entry.typeOfWork]),
    spacer(),
    table(
      { widths: [34, 33, 33], header: ['Total Fees', 'Date Of Pay', 'Paid Fees'] },
      // The total on the first line, then one line per payment
      ...(payments.length ? payments : [null]).map((payment, index) => [
        index === 0 ? amount(totalAmount) : '',
        payment ? formDate(payment.receivedOn) : '',
        payment ? amount(payment.amount) : '',
      ]),
    ),
    styled({ align: 'right', bold: true }, 'Balance Amount ', field(amount(balance), 12)),
    rule,
    ...(notes.length ? [styled({ bold: true }, 'Note :'), ...notes.map((note) => small(note)), spacer()] : []),
    columns([50, 50], [text('Thanking You!')], [signature([`For ${titleCase(companyName)}`, 'Proprietor'])]),
  ]
}

/** The receipt, ready for FormSheet and formFileResponse */
export function receiptForm(options: ReceiptOptions): ResolvedForm {
  const name = 'Receipt'
  return {
    name,
    fileName: `${name} - ${options.entry.inwardId}`,
    // The values are already plain strings, so there are no value functions to read
    blocks: resolveBlocks(receiptBlocks(options), () => ''),
  }
}

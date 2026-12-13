import 'server-only'
import { getCompanyName } from '@/features/company/company.service'
import { findPayments } from '@/features/inward-payment/inward-payment.repository'
import { receiptForm } from '@/features/inward-payment/inward-payment.receipt'
import type { ResolvedForm } from '@/features/vehicle-forms/vehicle-forms.types'
import { findStudentEntry } from './student-receipt.repository'

// The student's fee receipt (old Report/ReceiptReport.rdlc), with the school's notes

export type LoadStudentReceiptResult = { status: 'ok'; form: ResolvedForm } | { status: 'unknown-student' }

const NOTES = [
  '1) Fees are not refundable.',
  '2) Licence will not be issued without receipt.',
  '3) Course should be completed within 45 days from the date of admission.',
  '4) Balance fees should be paid after 10 days from commencing the training schedule.',
]

/** The receipt for a student's `cashinward` entry. `inwardId` is as in the URL. A database failure is thrown. */
export async function loadStudentReceipt(inwardId: string): Promise<LoadStudentReceiptResult> {
  if (!/^\d{1,15}$/.test(inwardId)) return { status: 'unknown-student' }
  const id = Number(inwardId)

  const [entry, payments, companyName] = await Promise.all([findStudentEntry(id), findPayments(id), getCompanyName()])
  if (!entry) return { status: 'unknown-student' }
  return { status: 'ok', form: receiptForm({ entry, payments, companyName, notes: NOTES }) }
}

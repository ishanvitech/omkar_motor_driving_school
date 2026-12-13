import 'server-only'
import { getCompanyName } from '@/features/company/company.service'
import { findPayments } from '@/features/inward-payment/inward-payment.repository'
import { receiptForm } from '@/features/inward-payment/inward-payment.receipt'
import { findVehicleWorkById } from '@/features/vehicle-work/vehicle-work.repository'
import type { ResolvedForm } from '@/features/vehicle-forms/vehicle-forms.types'

// A vehicle entry's fee receipt (old Report/ReceiptFromother.rdlc): the vehicle number, and no notes.
// The entry is a Vehicle Daily Work row in `cashinward` (IsStudentOrVehicle = 2).

export type LoadVehicleReceiptResult = { status: 'ok'; form: ResolvedForm } | { status: 'unknown-entry' }

/** The receipt for a vehicle entry. `inwardId` is as in the URL. A database failure is thrown. */
export async function loadVehicleReceipt(inwardId: string): Promise<LoadVehicleReceiptResult> {
  if (!/^\d{1,15}$/.test(inwardId)) return { status: 'unknown-entry' }
  const id = Number(inwardId)

  const [entry, payments, companyName] = await Promise.all([findVehicleWorkById(id), findPayments(id), getCompanyName()])
  if (!entry) return { status: 'unknown-entry' }
  return { status: 'ok', form: receiptForm({ entry, payments, companyName }) }
}

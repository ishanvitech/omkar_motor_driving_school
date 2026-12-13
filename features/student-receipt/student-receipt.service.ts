import 'server-only'
import dayjs from 'dayjs'
import { MESSAGES } from '@/lib/actions/action-result'
import { AppError, conflictError, notFoundError } from '@/lib/actions/app-error'
import { transaction } from '@/lib/db/query'
import { findPayments, insertPayment, lockNextPaymentId } from '@/features/inward-payment/inward-payment.repository'
import { money, sumPayments } from '@/features/inward-payment/inward-payment.service'
import { findUserBranchId } from '@/features/user/user.repository'
import { findStudentEntry, type StoredStudentEntry } from './student-receipt.repository'
import type { CreateStudentReceiptInput } from './student-receipt.schema'
import type { StudentAccount } from './student-receipt.types'

// Receipt From Student: money a student pays after enrolling. Each receipt is one more `inwarddetails`
// row against their inward ID; the balance is the entry's total less every payment so far.

const notAStudent = (inwardId: number) => notFoundError(`No student has inward ID ${inwardId}.`)

function toAccount(entry: StoredStudentEntry, payments: { amount: string | null }[]): StudentAccount {
  const totalAmount = money(entry.totalAmount)
  const paidAmount = sumPayments(payments)
  return {
    inwardId: Number(entry.inwardId),
    firstName: entry.firstName,
    middleName: entry.middleName,
    lastName: entry.lastName,
    birthDate: entry.birthDate,
    enrollmentDate: entry.enrollmentDate,
    totalAmount,
    paidAmount,
    balanceAmount: money(totalAmount - paidAmount),
  }
}

export async function getStudentAccount(inwardId: number): Promise<StudentAccount> {
  const [entry, payments] = await Promise.all([findStudentEntry(inwardId), findPayments(inwardId)])
  if (!entry) throw notAStudent(inwardId)
  return toAccount(entry, payments)
}

/** Records a payment and returns the student's fees after it */
export async function createStudentReceipt(input: CreateStudentReceiptInput, userId: number): Promise<StudentAccount> {
  return transaction(async (db) => {
    // Lock the entry, then its payments: two receipts at once can't both take the same balance
    const entry = await findStudentEntry(input.inwardId, db, true)
    if (!entry) throw notAStudent(input.inwardId)
    const payments = await findPayments(input.inwardId, db, true)
    const { balanceAmount } = toAccount(entry, payments)

    const paid = money(input.paidAmount)
    if (balanceAmount <= 0) {
      throw conflictError(`The fees for inward ID ${input.inwardId} are already fully paid.`, {
        paidAmount: 'Nothing is left to pay.',
      })
    }
    if (paid > balanceAmount) {
      throw conflictError(`Paid amount cannot be more than the balance of ${balanceAmount}.`, {
        paidAmount: `Paid amount cannot be more than the balance of ${balanceAmount}.`,
      })
    }
    if (entry.enrollmentDate && dayjs(input.receivedOn).isBefore(entry.enrollmentDate, 'day')) {
      const enrolled = dayjs(entry.enrollmentDate).format('DD/MM/YYYY')
      throw new AppError('VALIDATION', MESSAGES.validation, {
        receivedOn: `Date cannot be before the enrollment date (${enrolled}).`,
      })
    }

    const id = await lockNextPaymentId(db)
    const branchId = await findUserBranchId(userId, db)
    await insertPayment(
      { id, inwardId: input.inwardId, amount: paid, receivedOn: input.receivedOn, receivedBy: userId, branchId },
      db,
    )

    return toAccount(entry, [...payments, { amount: String(paid) }])
  })
}

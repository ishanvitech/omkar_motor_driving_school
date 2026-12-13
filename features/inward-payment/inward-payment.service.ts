import 'server-only'

// Money helpers shared by the features that record payments in `inwarddetails`.
// DECIMAL columns come back as strings; amounts are kept to 2 decimals so sums don't drift.

export const money = (value: number | string | null | undefined) => Math.round(Number(value ?? 0) * 100) / 100

export const sumPayments = (payments: { amount: string | null }[]) =>
  money(payments.reduce((sum, payment) => sum + money(payment.amount), 0))

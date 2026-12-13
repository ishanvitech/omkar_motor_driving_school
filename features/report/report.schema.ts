import * as yup from 'yup'
import { optionalIsoDate, recordId } from '@/lib/validation'

// What a date-range report is asked for, as its action and download route receive it ('YYYY-MM-DD').
// The pages check the same range with dateRangeSchema (lib/validation) on Dayjs values.

const dateRange = {
  fromDate: optionalIsoDate('From date').required('From date is required.'),
  toDate: optionalIsoDate('To date')
    .required('To date is required.')
    // 'YYYY-MM-DD' strings compare in date order
    .test('not-before', 'To date cannot be before from date.', function (value) {
      const from = this.parent.fromDate as string | undefined
      return !value || !from || value >= from
    }),
}

export const reportRangeSchema = yup.object(dateRange)

/** The branch-wise reports: the same range for one branch */
export const branchReportRangeSchema = yup.object({
  ...dateRange,
  branchId: recordId('branch').required('Select a branch.'),
})

export type ReportRange = yup.InferType<typeof reportRangeSchema>
export type BranchReportRange = yup.InferType<typeof branchReportRangeSchema>

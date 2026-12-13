import * as yup from 'yup'
import { optionalIsoDate } from '@/lib/validation'

// The date range the report is asked for, as the action and the download route receive it

export const insuranceExpiryReportSchema = yup.object({
  fromDate: optionalIsoDate('From date').required('From date is required.'),
  toDate: optionalIsoDate('To date')
    .required('To date is required.')
    // 'YYYY-MM-DD' strings compare in date order
    .test('not-before', 'To date cannot be before from date.', function (value) {
      const from = this.parent.fromDate as string | undefined
      return !value || !from || value >= from
    }),
})

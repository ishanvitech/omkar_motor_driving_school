'use client'

import { useState } from 'react'
import { useFormik } from 'formik'
import { FileSpreadsheet, FileText, FileType, Search } from 'lucide-react'
import { Button, buttonVariants } from '@/components/ui/button'
import DataTable, { type DataTableColumn } from '@/components/ui/datatable'
import { DatePicker } from '@/components/ui/date-picker'
import { callAction } from '@/lib/actions/action-result'
import { useActionFeedback } from '@/lib/actions/use-action-feedback'
import { dateFieldProps } from '@/lib/form-fields'
import { dateRangeSchema, emptyDateRange } from '@/lib/validation'
import { loadPermanentLicenceReport } from '@/features/permanent-licence-report/permanent-licence-report.actions'
import { PERMANENT_LICENCE_COLUMNS, permanentLicenceDownloadPath } from '@/features/permanent-licence-report/permanent-licence-report.constants'
import type { PermanentLicenceRow } from '@/features/permanent-licence-report/permanent-licence-report.types'
import type { VehicleFormFormat } from '@/features/vehicle-forms/vehicle-forms.constants'

const columns: DataTableColumn<PermanentLicenceRow>[] = PERMANENT_LICENCE_COLUMNS.map(({ key, header, width }) => ({
  accessorKey: key,
  header,
  size: width * 6,
}))

const DOWNLOADS: { format: VehicleFormFormat; label: string; Icon: typeof FileText }[] = [
  { format: 'pdf', label: 'PDF', Icon: FileText },
  { format: 'docx', label: 'Word', Icon: FileType },
  { format: 'xlsx', label: 'Excel', Icon: FileSpreadsheet },
]

/** What the table shows, with the range ('YYYY-MM-DD') the downloads use */
interface LoadedReport {
  fromDate: string
  toDate: string
  rows: PermanentLicenceRow[]
}

export default function PermanentLicenceExpiryReportPage() {
  const { handleResult } = useActionFeedback()
  const [report, setReport] = useState<LoadedReport | null>(null)

  const formik = useFormik({
    initialValues: emptyDateRange,
    validationSchema: dateRangeSchema,
    onSubmit: async (values) => {
      const range = {
        fromDate: values.fromDate!.format('YYYY-MM-DD'),
        toDate: values.toDate!.format('YYYY-MM-DD'),
      }
      const result = await callAction(() => loadPermanentLicenceReport(range))
      if (result.success) setReport({ ...range, rows: result.data })
      else handleResult(result)
    },
  })
  const { fromDate, toDate } = formik.values
  const count = report ? `${report.rows.length} ${report.rows.length === 1 ? 'licence' : 'licences'}` : ''

  return (
    <>
      <div className="eyebrow">Report</div>
      <h1 className="mt-1 font-heading text-2xl font-bold tracking-tight">Permanent Licence Expiry Report</h1>

      <form onSubmit={formik.handleSubmit} noValidate className="mt-6 rounded-2xl bg-background p-5">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <DatePicker
            {...dateFieldProps(formik, 'fromDate')}
            size="sm"
            topLabel="From date"
            format="DD/MM/YYYY"
            required
            maxDate={toDate ?? undefined}
          />
          <DatePicker
            {...dateFieldProps(formik, 'toDate')}
            size="sm"
            topLabel="To date"
            format="DD/MM/YYYY"
            required
            minDate={fromDate ?? undefined}
          />
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <Button type="submit" size="lg" disabled={formik.isSubmitting}>
            <Search />
            {formik.isSubmitting ? 'Loading...' : 'Show'}
          </Button>
          {report &&
            report.rows.length > 0 &&
            DOWNLOADS.map(({ format, label, Icon }) => (
              // A plain link: the server answers with the file as a download, so the page stays as it is
              <a
                key={format}
                href={permanentLicenceDownloadPath(format, report.fromDate, report.toDate)}
                className={buttonVariants({ variant: 'outline', size: 'lg' })}
              >
                <Icon />
                {label}
              </a>
            ))}
        </div>
      </form>

      {report && (
        <div className="mt-6 rounded-2xl bg-background p-5">
          <DataTable
            columns={columns}
            data={report.rows}
            title={count}
            searchPlaceholder="Search name, licence no., class"
            pageSizeOptions={[10, 25, 50, 100]}
            wrapHeaders
            emptyMessage="No permanent licence expires in this period."
          />
        </div>
      )}
    </>
  )
}

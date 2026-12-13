'use client'

import { useState } from 'react'
import { useFormik } from 'formik'
import { FileSpreadsheet, FileText, FileType, Search } from 'lucide-react'
import * as yup from 'yup'
import { Button, buttonVariants } from '@/components/ui/button'
import DataTable, { type DataTableColumn } from '@/components/ui/datatable'
import { DatePicker } from '@/components/ui/date-picker'
import { Select } from '@/components/ui/select'
import { callAction } from '@/lib/actions/action-result'
import { useActionFeedback } from '@/lib/actions/use-action-feedback'
import { dateFieldProps, fieldProps } from '@/lib/form-fields'
import { dateRangeSchema, emptyDateRange } from '@/lib/validation'
import type { Branch } from '@/features/branch/branch.types'
import { loadBranchwiseExpenseReport } from '@/features/expense-report/expense-report.actions'
import { EXPENSE_REPORT_COLUMNS, branchwiseExpenseReportDownloadPath } from '@/features/expense-report/expense-report.constants'
import type { ExpenseReportRow } from '@/features/expense-report/expense-report.types'
import type { VehicleFormFormat } from '@/features/vehicle-forms/vehicle-forms.constants'

const formatAmount = (value: number) => value.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

const columns: DataTableColumn<ExpenseReportRow>[] = EXPENSE_REPORT_COLUMNS.map(({ key, header, width }) => ({
  accessorKey: key,
  header,
  size: width * 6,
}))

const DOWNLOADS: { format: VehicleFormFormat; label: string; Icon: typeof FileText }[] = [
  { format: 'pdf', label: 'PDF', Icon: FileText },
  { format: 'docx', label: 'Word', Icon: FileType },
  { format: 'xlsx', label: 'Excel', Icon: FileSpreadsheet },
]

const validationSchema = dateRangeSchema.shape({ branchId: yup.string().required('Select a branch.') })

/** What the table shows, with the range ('YYYY-MM-DD') and branch the downloads use */
interface LoadedReport {
  fromDate: string
  toDate: string
  branchId: number
  rows: ExpenseReportRow[]
  total: number
}

export function BranchwiseExpenseReportPage({ branches, branchesError }: { branches: Branch[]; branchesError: string | null }) {
  const { handleResult } = useActionFeedback()
  const [report, setReport] = useState<LoadedReport | null>(null)

  const formik = useFormik({
    initialValues: { ...emptyDateRange, branchId: branches.length === 1 ? String(branches[0].id) : '' },
    validationSchema,
    onSubmit: async (values) => {
      const range = {
        fromDate: values.fromDate!.format('YYYY-MM-DD'),
        toDate: values.toDate!.format('YYYY-MM-DD'),
        branchId: Number(values.branchId),
      }
      const result = await callAction(() => loadBranchwiseExpenseReport(range))
      if (result.success) setReport({ ...range, rows: result.data.rows, total: result.data.total ?? 0 })
      else handleResult(result)
    },
  })
  const { fromDate, toDate } = formik.values
  const count = report ? `${report.rows.length} ${report.rows.length === 1 ? 'expense' : 'expenses'}` : ''

  return (
    <>
      <div className="eyebrow">Report</div>
      <h1 className="mt-1 font-heading text-2xl font-bold tracking-tight">Branchwise Expense Report</h1>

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
          <Select
            {...fieldProps(formik, 'branchId')}
            size="sm"
            label="Branch"
            placeholder="Select branch"
            required
            options={branches.map((branch) => ({ label: branch.name, value: String(branch.id) }))}
            error={fieldProps(formik, 'branchId').error || Boolean(branchesError)}
            helperText={fieldProps(formik, 'branchId').helperText ?? branchesError ?? undefined}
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
                href={branchwiseExpenseReportDownloadPath(format, report.fromDate, report.toDate, report.branchId)}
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
            searchPlaceholder="Search name, type, vehicle no."
            pageSizeOptions={[10, 25, 50, 100]}
            wrapHeaders
            emptyMessage="No expense was entered in this period."
          />
          {report.rows.length > 0 && (
            <p className="mt-3 text-right text-sm font-semibold">Total expense: {formatAmount(report.total)}</p>
          )}
        </div>
      )}
    </>
  )
}

'use client'

import { useMemo, useRef, useState } from 'react'
import dayjs, { type Dayjs } from 'dayjs'
import { useFormik } from 'formik'
import { Loader2, Search } from 'lucide-react'
import * as yup from 'yup'
import DataTable, { type DataTableColumn } from '@/components/ui/datatable'
import { DatePicker } from '@/components/ui/date-picker'
import { Select, type SelectOption } from '@/components/ui/select'
import { callAction } from '@/lib/actions/action-result'
import { useActionFeedback } from '@/lib/actions/use-action-feedback'
import { dateFieldProps, fieldProps } from '@/lib/form-fields'
import { optionalPastDate } from '@/lib/validation'
import { loadStudentNameOptions, searchStudents } from '@/features/student/student.actions'
import { studentNameFields } from '@/features/student/student.schema'
import type { StudentSearchResult } from '@/features/student/student.types'

const toOptions = (names: string[]): SelectOption[] => names.map((name) => ({ label: name, value: name }))

const formatDate = (value: string | null) => (value ? dayjs(value).format('DD/MM/YYYY') : '—')

const columns: DataTableColumn<StudentSearchResult>[] = [
  { accessorKey: 'inwardId', header: 'Inward ID', size: 100, Cell: ({ cell }) => cell.getValue<number | null>() ?? '—' },
  { accessorKey: 'dateOfWork', header: 'Date of work', size: 120, Cell: ({ cell }) => formatDate(cell.getValue<string | null>()) },
  { accessorKey: 'firstName', header: 'First name' },
  { accessorKey: 'middleName', header: 'Middle name' },
  { accessorKey: 'lastName', header: 'Last name' },
  { accessorKey: 'birthDate', header: 'Birth date', size: 120, Cell: ({ cell }) => formatDate(cell.getValue<string | null>()) },
]

// Same name rules the server applies; middle and last name narrow the search but are optional
const validationSchema = yup.object({
  ...studentNameFields,
  birthDate: optionalPastDate(),
})

interface SearchStudentFormProps {
  /** Every distinct first name in `student`, for the First name dropdown */
  firstNames: string[]
  /** Set when the first names could not be loaded */
  firstNamesError: string | null
}

export function SearchStudentForm({ firstNames, firstNamesError }: SearchStudentFormProps) {
  const { handleResult } = useActionFeedback()
  const firstNameOptions = useMemo(() => toOptions(firstNames), [firstNames])
  const [middleNameOptions, setMiddleNameOptions] = useState<SelectOption[]>([])
  const [lastNameOptions, setLastNameOptions] = useState<SelectOption[]>([])
  const [loadingNames, setLoadingNames] = useState(false)
  // null until the first search, so the table only appears after Search is clicked
  const [results, setResults] = useState<StudentSearchResult[] | null>(null)
  // Only the latest name lookup may update the dropdowns, even if an older one answers later
  const latestLookup = useRef(0)

  const formik = useFormik({
    initialValues: { firstName: '', middleName: '', lastName: '', birthDate: null as Dayjs | null },
    validationSchema,
    onSubmit: async ({ birthDate, ...names }) => {
      const result = await callAction(() =>
        searchStudents({ ...names, birthDate: birthDate?.isValid() ? birthDate.format('YYYY-MM-DD') : null }),
      )
      if (result.success) {
        setResults(result.data)
      } else {
        handleResult(result, formik)
      }
    },
  })

  /** Loads the middle names (when middleName is undefined) and the last names for the chosen names */
  async function loadNames(firstName: string, middleName?: string) {
    const lookup = ++latestLookup.current
    setLoadingNames(true)
    const result = await callAction(() => loadStudentNameOptions({ firstName, middleName: middleName ?? '' }))
    if (lookup !== latestLookup.current) return
    setLoadingNames(false)
    if (!result.success) {
      handleResult(result)
      return
    }
    if (middleName === undefined) setMiddleNameOptions(toOptions(result.data.middleNames))
    setLastNameOptions(toOptions(result.data.lastNames))
  }

  function handleFirstNameChange(firstName: string) {
    // A different first name means different middle and last names
    formik.setValues({ ...formik.values, firstName, middleName: '', lastName: '' })
    setMiddleNameOptions([])
    setLastNameOptions([])
    setResults(null)
    if (firstName) {
      loadNames(firstName)
    } else {
      latestLookup.current++
      setLoadingNames(false)
    }
  }

  function handleMiddleNameChange(middleName: string) {
    formik.setValues({ ...formik.values, middleName, lastName: '' })
    // Narrow the last names to that middle name (or widen back to all of them when cleared)
    if (formik.values.firstName) loadNames(formik.values.firstName, middleName || '')
  }

  const firstNameField = fieldProps(formik, 'firstName')
  const hasFirstName = Boolean(formik.values.firstName)

  return (
    <>
      <div className="eyebrow">Manage</div>
      <h1 className="mt-1 font-heading text-2xl font-bold tracking-tight">Search student</h1>

      <form onSubmit={formik.handleSubmit} noValidate className="mt-6 rounded-2xl bg-background p-5">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-[repeat(4,minmax(0,1fr))_auto]">
          <Select
            {...firstNameField}
            error={Boolean(firstNamesError) || firstNameField.error}
            helperText={firstNamesError ?? firstNameField.helperText}
            searchable
            size="sm"
            placeholder="First name"
            options={firstNameOptions}
            onValueChange={handleFirstNameChange}
            noOptionsText="No student has this first name"
          />
          <Select
            {...fieldProps(formik, 'middleName')}
            searchable
            size="sm"
            placeholder={hasFirstName ? 'Any middle name' : 'Middle name'}
            options={middleNameOptions}
            onValueChange={handleMiddleNameChange}
            loading={loadingNames && middleNameOptions.length === 0}
            disabled={!hasFirstName}
            noOptionsText="No middle names for this first name"
          />
          <Select
            {...fieldProps(formik, 'lastName')}
            searchable
            size="sm"
            placeholder={hasFirstName ? 'Any last name' : 'Last name'}
            options={lastNameOptions}
            onValueChange={(lastName) => formik.setFieldValue('lastName', lastName)}
            loading={loadingNames}
            disabled={!hasFirstName}
            noOptionsText="No last names for these names"
          />
          <DatePicker
            {...dateFieldProps(formik, 'birthDate')}
            size="sm"
            label="Birth date"
            format="DD/MM/YYYY"
            disableFuture
          />
          <button
            type="submit"
            disabled={formik.isSubmitting}
            className="gradient-primary flex h-10 items-center justify-center gap-2 rounded-xl px-5 text-sm font-bold text-primary-foreground cursor-pointer transition-colors hover:shadow-lg disabled:cursor-default disabled:opacity-60"
          >
            {formik.isSubmitting ? <Loader2 className="size-4 animate-spin" /> : <Search className="size-4" />}
            {formik.isSubmitting ? 'Searching…' : 'Search'}
          </button>
        </div>
      </form>

      {results && (
        <div className="mt-5 rounded-2xl bg-background p-5">
          <DataTable
            title={`Students (${results.length})`}
            columns={columns}
            data={results}
            enableSearch={false}
            emptyMessage="No students match your search."
          />
        </div>
      )}
    </>
  )
}

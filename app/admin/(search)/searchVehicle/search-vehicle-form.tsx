'use client'

import { useMemo, useRef, useState } from 'react'
import dayjs from 'dayjs'
import { useFormik } from 'formik'
import { useRouter } from 'next/navigation'
import { Loader2, Search } from 'lucide-react'
import DataTable, { type DataTableColumn } from '@/components/ui/datatable'
import { Input } from '@/components/ui/input'
import { Select, type SelectOption } from '@/components/ui/select'
import { callAction } from '@/lib/actions/action-result'
import { useActionFeedback } from '@/lib/actions/use-action-feedback'
import { fieldProps } from '@/lib/form-fields'
import { loadVehicleOwnerNameOptions, searchVehicles } from '@/features/vehicle-work/vehicle-work.actions'
import { searchVehicleWorkSchema, VEHICLE_NO_MAX_LENGTH } from '@/features/vehicle-work/vehicle-work.schema'
import type { VehicleSearchRow } from '@/features/vehicle/vehicle.types'
import type { VehicleSearchResults, VehicleWorkResult } from '@/features/vehicle-work/vehicle-work.types'

const toOptions = (names: string[]): SelectOption[] => names.map((name) => ({ label: name, value: name }))

const columns: DataTableColumn<VehicleWorkResult>[] = [
  { accessorKey: 'inwardId', header: 'Inward ID', size: 100 },
  { accessorKey: 'vehicleNo', header: 'Vehicle no', size: 140 },
  {
    accessorKey: 'dateOfWork',
    header: 'Date of work',
    size: 120,
    Cell: ({ cell }) => {
      const value = cell.getValue<string | null>()
      return value ? dayjs(value).format('DD/MM/YYYY') : '—'
    },
  },
  { accessorKey: 'firstName', header: 'First name' },
  { accessorKey: 'middleName', header: 'Middle name' },
  { accessorKey: 'lastName', header: 'Last name' },
  { accessorKey: 'typeOfWork', header: 'Type of work', Cell: ({ cell }) => cell.getValue<string>() || '—' },
]

/** Saved vehicles (Vehicle Master), shown when no work entry matches */
const vehicleColumns: DataTableColumn<VehicleSearchRow>[] = [
  { accessorKey: 'vehicleNo', header: 'Vehicle no', size: 140 },
  { accessorKey: 'ownerName', header: 'Owner name' },
  { accessorKey: 'vehicleClass', header: 'Class' },
]

interface SearchVehicleFormProps {
  /** Every distinct owner first name in the vehicle work entries, for the First name dropdown */
  firstNames: string[]
  /** Set when the first names could not be loaded */
  firstNamesError: string | null
}

export function SearchVehicleForm({ firstNames, firstNamesError }: SearchVehicleFormProps) {
  const router = useRouter()
  const { handleResult } = useActionFeedback()
  const firstNameOptions = useMemo(() => toOptions(firstNames), [firstNames])
  const [middleNameOptions, setMiddleNameOptions] = useState<SelectOption[]>([])
  const [lastNameOptions, setLastNameOptions] = useState<SelectOption[]>([])
  const [loadingNames, setLoadingNames] = useState(false)
  // null until the first search, so the table only appears after Search is clicked
  const [results, setResults] = useState<VehicleSearchResults | null>(null)
  // Only the latest name lookup may update the dropdowns, even if an older one answers later
  const latestLookup = useRef(0)

  const formik = useFormik({
    initialValues: { firstName: '', middleName: '', lastName: '', vehicleNo: '' },
    // Same rules the server applies: a first name or a vehicle no. is needed
    validationSchema: searchVehicleWorkSchema,
    onSubmit: async (values) => {
      const result = await callAction(() => searchVehicles(values))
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
    const result = await callAction(() => loadVehicleOwnerNameOptions({ firstName, middleName: middleName ?? '' }))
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
      <h1 className="mt-1 font-heading text-2xl font-bold tracking-tight">Search vehicle</h1>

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
            noOptionsText="No owner has this first name"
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
          <Input
            {...fieldProps(formik, 'vehicleNo')}
            size="sm"
            placeholder="Vehicle no"
            slotProps={{ htmlInput: { maxLength: VEHICLE_NO_MAX_LENGTH } }}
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
          {results.vehicles.length > 0 ? (
            <>
              <p role="status" className="mb-3 text-sm text-muted-foreground">
                No daily work found. These vehicles are saved in Vehicle Master.
              </p>
              <DataTable
                key="vehicles"
                title={`Saved vehicles (${results.vehicles.length})`}
                columns={vehicleColumns}
                data={results.vehicles}
                enableSearch={false}
                onEdit={(row) => router.push(`/admin/vehicleMaster/edit/${encodeURIComponent(row.vehicleNo)}`)}
                getRowLabel={(row) => row.vehicleNo}
              />
            </>
          ) : (
            <DataTable
              key="entries"
              title={`Vehicles (${results.entries.length})`}
              columns={columns}
              data={results.entries}
              enableSearch={false}
              emptyMessage="No vehicles match your search."
            />
          )}
        </div>
      )}
    </>
  )
}

'use client'

import { useRef, useState } from 'react'
import dayjs from 'dayjs'
import { useRouter } from 'next/navigation'
import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import DataTable, { type DataTableColumn, type DataTableQuery } from '@/components/ui/datatable'
import { callAction } from '@/lib/actions/action-result'
import { useActionFeedback } from '@/lib/actions/use-action-feedback'
import { loadVehiclePage } from '@/features/vehicle/vehicle.actions'
import { VEHICLE_PAGE_SIZES } from '@/features/vehicle/vehicle.schema'
import type { VehicleListRow, VehiclePage } from '@/features/vehicle/vehicle.types'

const columns: DataTableColumn<VehicleListRow>[] = [
  { accessorKey: 'vehicleNo', header: 'Vehicle no.', size: 140 },
  { accessorKey: 'ownerName', header: 'Owner name', size: 220 },
  { accessorKey: 'mobileNo', header: 'Mobile no.', size: 130 },
  { accessorKey: 'vehicleClass', header: 'Class', size: 110 },
  { accessorKey: 'make', header: 'Make', size: 180 },
  { accessorKey: 'model', header: 'Model', size: 160 },
  {
    accessorKey: 'registrationDate',
    header: 'Registration date',
    size: 140,
    Cell: ({ cell }) => {
      const value = cell.getValue<string | null>()
      return value ? dayjs(value).format('DD/MM/YYYY') : ''
    },
  },
]

// Typing waits this long for a pause before searching, so each key press doesn't query the server
const SEARCH_DELAY_MS = 300

interface VehiclesPageProps {
  /** The first page, newest vehicles first; null if it couldn't be loaded */
  firstPage: VehiclePage | null
}

export function VehiclesPage({ firstPage }: VehiclesPageProps) {
  const router = useRouter()
  const { handleResult } = useActionFeedback()
  const [page, setPage] = useState<VehiclePage>(firstPage ?? { rows: [], total: 0 })
  const [loading, setLoading] = useState(false)
  const searchTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  // Only the latest request may fill the table; an older one finishing late is ignored
  const latestRequest = useRef(0)

  async function fetchPage(query: DataTableQuery) {
    const request = ++latestRequest.current
    setLoading(true)
    const result = await callAction(() => loadVehiclePage(query))
    if (request !== latestRequest.current) return
    setLoading(false)
    if (result.success) setPage(result.data)
    else handleResult(result)
  }

  function onQueryChange(query: DataTableQuery) {
    clearTimeout(searchTimer.current)
    // A page change is a click: load at once. Typing waits for a pause.
    if (query.pageIndex > 0 || query.search === '') void fetchPage(query)
    else searchTimer.current = setTimeout(() => void fetchPage(query), SEARCH_DELAY_MS)
  }

  return (
    <>
      <div className="eyebrow">Master</div>
      <h1 className="mt-1 font-heading text-2xl font-bold tracking-tight">Vehicles</h1>

      <div className="mt-6 rounded-2xl bg-background p-5">
        <div className="mb-4 flex justify-end">
          <Button type="button" size="lg" onClick={() => router.push('/admin/vehicleMaster/add')}>
            <Plus />
            Add vehicle
          </Button>
        </div>
        <DataTable
          columns={columns}
          data={page.rows}
          onEdit={(row) => router.push(`/admin/vehicleMaster/edit/${encodeURIComponent(row.vehicleNo)}`)}
          getRowLabel={(row) => row.vehicleNo}
          searchPlaceholder="Search vehicle no., owner or mobile no."
          isLoading={loading}
          pageSize={VEHICLE_PAGE_SIZES[0]}
          pageSizeOptions={VEHICLE_PAGE_SIZES}
          serverSide={{ rowCount: page.total, onQueryChange }}
          emptyMessage={
            firstPage ? 'No vehicles match your search.' : 'Could not load the vehicles. Please reload the page.'
          }
        />
      </div>
    </>
  )
}

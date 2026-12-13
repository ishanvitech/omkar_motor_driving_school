'use client'

import { useRef, useState } from 'react'
import dayjs from 'dayjs'
import { useRouter } from 'next/navigation'
import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import DataTable, { type DataTableColumn, type DataTableQuery } from '@/components/ui/datatable'
import { callAction } from '@/lib/actions/action-result'
import { useActionFeedback } from '@/lib/actions/use-action-feedback'
import { vehicleReceiptPrintPath } from '@/features/vehicle-receipt/vehicle-receipt.constants'
import { loadVehicleWorkPage } from '@/features/vehicle-work/vehicle-work.actions'
import { VEHICLE_WORK_PAGE_SIZES } from '@/features/vehicle-work/vehicle-work.schema'
import type { VehicleWorkListRow, VehicleWorkPage } from '@/features/vehicle-work/vehicle-work.types'

/** Long text wraps, so the amounts and the Actions column stay in view */
const wrapText = (text: string) => <span className="block w-28 whitespace-normal">{text || '—'}</span>

const amountColumn = (accessorKey: 'totalAmount' | 'paidAmount' | 'balanceAmount', header: string) =>
  ({
    accessorKey,
    header,
    size: 76,
    Cell: ({ row }) => row.original[accessorKey].toFixed(2),
  }) satisfies DataTableColumn<VehicleWorkListRow>

const columns: DataTableColumn<VehicleWorkListRow>[] = [
  { accessorKey: 'inwardId', header: 'Inward ID', size: 84 },
  { accessorKey: 'vehicleNo', header: 'Vehicle no.', size: 120 },
  {
    accessorKey: 'dateOfWork',
    header: 'Date',
    size: 96,
    Cell: ({ row }) => (row.original.dateOfWork ? dayjs(row.original.dateOfWork).format('DD/MM/YYYY') : '—'),
  },
  { accessorKey: 'ownerName', header: 'Owner', size: 130, Cell: ({ row }) => wrapText(row.original.ownerName) },
  { accessorKey: 'typeOfWork', header: 'Type of work', size: 130, Cell: ({ row }) => wrapText(row.original.typeOfWork) },
  amountColumn('totalAmount', 'Total'),
  amountColumn('paidAmount', 'Paid'),
  amountColumn('balanceAmount', 'Balance'),
]

// Typing waits this long for a pause before searching, so each key press doesn't query the server
const SEARCH_DELAY_MS = 300

interface VehicleDailyWorkListProps {
  /** The first page, newest entries first; null if it couldn't be loaded */
  firstPage: VehicleWorkPage | null
}

export function VehicleDailyWorkList({ firstPage }: VehicleDailyWorkListProps) {
  const router = useRouter()
  const { handleResult } = useActionFeedback()
  const [page, setPage] = useState<VehicleWorkPage>(firstPage ?? { rows: [], total: 0 })
  const [failed, setFailed] = useState(firstPage === null)
  const [loading, setLoading] = useState(false)
  const searchTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  // Only the latest request may fill the table; an older one finishing late is ignored
  const latestRequest = useRef(0)
  async function fetchPage(query: DataTableQuery) {
    const request = ++latestRequest.current
    setLoading(true)
    const result = await callAction(() => loadVehicleWorkPage(query))
    if (request !== latestRequest.current) return
    setLoading(false)
    setFailed(!result.success)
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
      <div className="eyebrow">Daily Work</div>
      <h1 className="mt-1 font-heading text-2xl font-bold tracking-tight">Vehicle Daily Work</h1>

      <div className="mt-6 rounded-2xl bg-background p-5">
        <div className="mb-4 flex justify-end">
          <Button type="button" size="lg" onClick={() => router.push('/admin/vehicleDailyWork/add')}>
            <Plus />
            Add daily work
          </Button>
        </div>
        <DataTable
          // Narrower cells, so every column fits without scrolling sideways
          tableAddlClass="[&_.MuiTableCell-root]:px-2.5!"
          columns={columns}
          data={page.rows}
          onEdit={(row) => router.push(`/admin/vehicleDailyWork/edit/${row.inwardId}`)}
          // The entry's fee receipt, in a new window
          onPrint={(row) => window.open(vehicleReceiptPrintPath(row.inwardId), '_blank')}
          getRowLabel={(row) => `inward ID ${row.inwardId}`}
          searchPlaceholder="Search vehicle no., owner, phone…"
          isLoading={loading}
          pageSize={VEHICLE_WORK_PAGE_SIZES[0]}
          pageSizeOptions={VEHICLE_WORK_PAGE_SIZES}
          serverSide={{ rowCount: page.total, onQueryChange }}
          emptyMessage={failed ? 'Could not load the entries. Please reload the page.' : 'No entries found.'}
        />
      </div>
    </>
  )
}

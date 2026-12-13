'use client'

import { useRef, useState } from 'react'
import dayjs from 'dayjs'
import { useRouter } from 'next/navigation'
import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import DataTable, { type DataTableColumn, type DataTableQuery } from '@/components/ui/datatable'
import { callAction } from '@/lib/actions/action-result'
import { useActionFeedback } from '@/lib/actions/use-action-feedback'
import { loadStudentPage } from '@/features/student/student.actions'
import { STUDENT_PAGE_SIZES } from '@/features/student/student.schema'
import type { StudentListRow, StudentPage } from '@/features/student/student.types'

const formatDate = (value: string | null) => (value ? dayjs(value).format('DD/MM/YYYY') : '')

const columns: DataTableColumn<StudentListRow>[] = [
  { accessorKey: 'inwardId', header: 'Inward ID', size: 100 },
  { accessorKey: 'fullName', header: 'Full name', size: 240 },
  { accessorKey: 'mobileNo', header: 'Mobile no.', size: 130 },
  { accessorKey: 'birthDate', header: 'Birth date', size: 120, Cell: ({ cell }) => formatDate(cell.getValue<string | null>()) },
  {
    accessorKey: 'enrollmentDate',
    header: 'Date of enrollment',
    size: 140,
    Cell: ({ cell }) => formatDate(cell.getValue<string | null>()),
  },
  { accessorKey: 'vehicleClass', header: 'Class', size: 200 },
  { accessorKey: 'learningLicenceNo', header: 'LLR no.', size: 140 },
]

// Typing waits this long for a pause before searching, so each key press doesn't query the server
const SEARCH_DELAY_MS = 300

interface StudentsPageProps {
  /** The first page, newest students first; null if it couldn't be loaded */
  firstPage: StudentPage | null
}

export function StudentsPage({ firstPage }: StudentsPageProps) {
  const router = useRouter()
  const { handleResult } = useActionFeedback()
  const [page, setPage] = useState<StudentPage>(firstPage ?? { rows: [], total: 0 })
  const [loading, setLoading] = useState(false)
  const searchTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  // Only the latest request may fill the table; an older one finishing late is ignored
  const latestRequest = useRef(0)

  async function fetchPage(query: DataTableQuery) {
    const request = ++latestRequest.current
    setLoading(true)
    const result = await callAction(() => loadStudentPage(query))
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
      <h1 className="mt-1 font-heading text-2xl font-bold tracking-tight">Students</h1>

      <div className="mt-6 rounded-2xl bg-background p-5">
        <div className="mb-4 flex justify-end">
          <Button type="button" size="lg" onClick={() => router.push('/admin/studentRegistration/add')}>
            <Plus />
            Student registration
          </Button>
        </div>
        <DataTable
          columns={columns}
          data={page.rows}
          onEdit={(row) => router.push(`/admin/studentRegistration/edit/${row.inwardId}`)}
          getRowLabel={(row) => row.fullName}
          searchPlaceholder="Search name, mobile no., inward ID or LLR no."
          isLoading={loading}
          pageSize={STUDENT_PAGE_SIZES[0]}
          pageSizeOptions={STUDENT_PAGE_SIZES}
          serverSide={{ rowCount: page.total, onQueryChange }}
          emptyMessage={
            firstPage ? 'No students match your search.' : 'Could not load the students. Please reload the page.'
          }
        />
      </div>
    </>
  )
}

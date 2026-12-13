'use client'

import { useRouter } from 'next/navigation'
import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import DataTable, { type DataTableColumn } from '@/components/ui/datatable'
import type { UserListRow } from '@/features/user/user.types'

const columns: DataTableColumn<UserListRow>[] = [
  { accessorKey: 'id', header: 'ID', size: 90 },
  { accessorKey: 'userName', header: 'User name', size: 140 },
  { accessorKey: 'fullName', header: 'Full name', size: 220 },
  { accessorKey: 'mobileNo', header: 'Mobile no.', size: 130 },
  { accessorKey: 'email', header: 'Email', size: 200 },
  { accessorKey: 'branch', header: 'Branch', size: 140 },
  { accessorKey: 'status', header: 'Status', size: 100 },
]

export function UsersPage({ rows }: { rows: UserListRow[] }) {
  const router = useRouter()

  return (
    <>
      <div className="eyebrow">Admin</div>
      <h1 className="mt-1 font-heading text-2xl font-bold tracking-tight">Users</h1>

      <div className="mt-6 rounded-2xl bg-background p-5">
        <div className="mb-4 flex justify-end">
          <Button type="button" size="lg" onClick={() => router.push('/admin/addUser/add')}>
            <Plus />
            Add user
          </Button>
        </div>
        <DataTable
          columns={columns}
          data={rows}
          enableSearch={false}
          emptyMessage='No users yet. Click "Add user" to create one.'
        />
      </div>
    </>
  )
}

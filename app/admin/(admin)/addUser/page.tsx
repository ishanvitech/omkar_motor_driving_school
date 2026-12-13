import { connection } from 'next/server'
import { listUsers } from '@/features/user/user.service'
import { UsersPage } from './users-page'

export default async function UserListPage() {
  // Read the users on every request, not once at build time
  await connection()
  return <UsersPage rows={await listUsers()} />
}

import { connection } from 'next/server'
import { documentService } from '@/features/document/document.service'
import { DocumentsPage } from './documents-page'

export default async function DocumentAdminPage() {
  // Read on every request, not once at build time. A failure shows the admin error screen (../error.tsx).
  await connection()
  const rows = await documentService.list()

  return <DocumentsPage rows={rows} />
}

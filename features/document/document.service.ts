import 'server-only'
import { namedMasterService } from '@/lib/masters/named-master.service'
import { documentRepository } from './document.repository'

// Document names are copied as text into cashinward.Docsubmitted, so deleting or renaming one leaves old entries unchanged.
export const documentService = namedMasterService(documentRepository, { label: 'Document', field: 'name' })

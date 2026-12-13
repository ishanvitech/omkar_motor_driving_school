'use server'

import {
  createNamedRecord,
  deleteNamedRecord,
  updateNamedRecord,
  type NamedMasterActionConfig,
} from '@/lib/masters/named-master.actions'
import { createDocumentSchema, updateDocumentSchema } from './document.schema'
import { documentService } from './document.service'

// Server Actions for the Document admin page

const config: NamedMasterActionConfig = {
  name: 'document',
  label: 'Document',
  createSchema: createDocumentSchema,
  updateSchema: updateDocumentSchema,
  service: documentService,
}

export async function addDocument(input: unknown) {
  return createNamedRecord(input, config)
}

export async function updateDocument(input: unknown) {
  return updateNamedRecord(input, config)
}

export async function deleteDocument(input: unknown) {
  return deleteNamedRecord(input, config)
}

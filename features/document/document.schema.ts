import * as yup from 'yup'
import { masterName, withRecordId } from '@/lib/masters/named-master.schema'

// Shared by the Document popup (client) and its actions (server), so both apply the same rules.

/** Matches `documentmaster.docname VARCHAR(150)` */
export const DOCUMENT_NAME_MAX_LENGTH = 150

export const createDocumentSchema = yup.object({
  // The characters existing rows use, e.g. "RC Book", "CAB & LOAD BODY"
  name: masterName({
    label: 'Document',
    max: DOCUMENT_NAME_MAX_LENGTH,
    min: 2,
    allowedSymbols: String.raw`.,&()'/\-`,
    symbolsHint: ". , & ( ) ' / -",
  }),
})

export const updateDocumentSchema = withRecordId(createDocumentSchema)

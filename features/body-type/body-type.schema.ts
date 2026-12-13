import * as yup from 'yup'
import { masterName, withRecordId } from '@/lib/masters/named-master.schema'

// Shared by the Body type popup (client) and its actions (server), so both apply the same rules.

/** Matches `masterbodytype.BodyType VARCHAR(250)` */
export const BODY_TYPE_NAME_MAX_LENGTH = 250

export const createBodyTypeSchema = yup.object({
  // The characters existing rows use, e.g. "D VAN", "GOODS (OPEN)"
  name: masterName({
    label: 'Body type',
    max: BODY_TYPE_NAME_MAX_LENGTH,
    min: 1,
    allowedSymbols: String.raw`.,&()/+_\-`,
    symbolsHint: ". , & ( ) / + _ -",
  }),
})

export const updateBodyTypeSchema = withRecordId(createBodyTypeSchema)

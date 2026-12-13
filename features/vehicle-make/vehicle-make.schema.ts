import * as yup from 'yup'
import { masterName, withRecordId } from '@/lib/masters/named-master.schema'

// Shared by the Make popup (client) and its actions (server), so both apply the same rules.

/** Matches `mastermake.Make VARCHAR(250)` */
export const VEHICLE_MAKE_NAME_MAX_LENGTH = 250

export const createVehicleMakeSchema = yup.object({
  // The characters existing rows use, e.g. "TATA 1613/42"
  name: masterName({
    label: 'Make',
    max: VEHICLE_MAKE_NAME_MAX_LENGTH,
    min: 1,
    allowedSymbols: String.raw`.,&()/+\-`,
    symbolsHint: ". , & ( ) / + -",
  }),
})

export const updateVehicleMakeSchema = withRecordId(createVehicleMakeSchema)

import * as yup from 'yup'
import { masterName, withRecordId } from '@/lib/masters/named-master.schema'

// Shared by the Class popup (client) and its actions (server), so both apply the same rules.

/** Matches `classofvehicle.Class VARCHAR(100)` */
export const VEHICLE_CLASS_NAME_MAX_LENGTH = 100

export const createVehicleClassSchema = yup.object({
  // The characters existing rows use, e.g. "Light Moter Vehicle", "LMV (NT)"
  name: masterName({
    label: 'Class',
    max: VEHICLE_CLASS_NAME_MAX_LENGTH,
    min: 1,
    allowedSymbols: String.raw`.,&()/\-`,
    symbolsHint: ". , & ( ) / -",
  }),
})

export const updateVehicleClassSchema = withRecordId(createVehicleClassSchema)

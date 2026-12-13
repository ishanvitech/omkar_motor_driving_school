import * as yup from 'yup'
import { masterName, withRecordId } from '@/lib/masters/named-master.schema'

// Shared by the Model popup (client) and its actions (server), so both apply the same rules.

/** Matches `mastermodel.Model VARCHAR(250)` */
export const VEHICLE_MODEL_NAME_MAX_LENGTH = 250

export const createVehicleModelSchema = yup.object({
  // The characters existing rows use, e.g. "407/31", "4*4"
  name: masterName({
    label: 'Model',
    max: VEHICLE_MODEL_NAME_MAX_LENGTH,
    min: 1,
    allowedSymbols: String.raw`.,&()'/+*_\[\]\-`,
    symbolsHint: ". , & ( ) ' / + * _ [ ] -",
  }),
})

export const updateVehicleModelSchema = withRecordId(createVehicleModelSchema)

import 'server-only'
import { namedMasterService } from '@/lib/masters/named-master.service'
import { vehicleModelRepository } from './vehicle-model.repository'

// Model names are copied as text into vehicalmaster.model, so deleting or renaming one leaves old vehicles unchanged.
export const vehicleModelService = namedMasterService(vehicleModelRepository, { label: 'Model', field: 'name' })

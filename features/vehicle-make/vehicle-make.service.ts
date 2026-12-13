import 'server-only'
import { namedMasterService } from '@/lib/masters/named-master.service'
import { vehicleMakeRepository } from './vehicle-make.repository'

// Make names are copied as text into vehicalmaster.make, so deleting or renaming one leaves old vehicles unchanged.
export const vehicleMakeService = namedMasterService(vehicleMakeRepository, { label: 'Make', field: 'name' })

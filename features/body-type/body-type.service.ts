import 'server-only'
import { namedMasterService } from '@/lib/masters/named-master.service'
import { bodyTypeRepository } from './body-type.repository'

// Body types are copied as text into vehicalmaster.bodytype, so deleting or renaming one leaves old vehicles unchanged.
export const bodyTypeService = namedMasterService(bodyTypeRepository, { label: 'Body type', field: 'name' })

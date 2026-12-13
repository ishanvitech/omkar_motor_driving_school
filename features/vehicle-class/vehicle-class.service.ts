import 'server-only'
import { namedMasterService } from '@/lib/masters/named-master.service'
import { vehicleClassRepository } from './vehicle-class.repository'

// Classes are copied as text into vehicalmaster.vehicleclass and studentenrolldetails.classofvehical, so deleting or renaming one leaves old records unchanged.
export const vehicleClassService = namedMasterService(vehicleClassRepository, { label: 'Class', field: 'name' })

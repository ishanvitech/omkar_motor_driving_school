import 'server-only'
import { namedMasterRepository } from '@/lib/masters/named-master.repository'

// SQL for the `classofvehicle` table (no AUTO_INCREMENT: ids are MAX + 1 under a lock)
export const vehicleClassRepository = namedMasterRepository({
  table: 'classofvehicle',
  idColumn: 'ID',
  nameColumn: 'Class',
})

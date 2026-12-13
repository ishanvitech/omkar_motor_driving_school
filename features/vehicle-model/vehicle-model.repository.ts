import 'server-only'
import { namedMasterRepository } from '@/lib/masters/named-master.repository'

// SQL for the `mastermodel` table (no AUTO_INCREMENT: ids are MAX + 1 under a lock)
export const vehicleModelRepository = namedMasterRepository({
  table: 'mastermodel',
  idColumn: 'ModelID',
  nameColumn: 'Model',
})

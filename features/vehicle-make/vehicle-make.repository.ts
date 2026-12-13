import 'server-only'
import { namedMasterRepository } from '@/lib/masters/named-master.repository'

// SQL for the `mastermake` table (no AUTO_INCREMENT: ids are MAX + 1 under a lock)
export const vehicleMakeRepository = namedMasterRepository({
  table: 'mastermake',
  idColumn: 'MakeID',
  nameColumn: 'Make',
})

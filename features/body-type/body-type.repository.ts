import 'server-only'
import { namedMasterRepository } from '@/lib/masters/named-master.repository'

// SQL for the `masterbodytype` table (no AUTO_INCREMENT: ids are MAX + 1 under a lock)
export const bodyTypeRepository = namedMasterRepository({
  table: 'masterbodytype',
  idColumn: 'BodyTypeID',
  nameColumn: 'BodyType',
})

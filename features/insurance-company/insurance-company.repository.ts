import 'server-only'
import { namedMasterRepository } from '@/lib/masters/named-master.repository'

// SQL for the `masterinsurancecompany` table (no AUTO_INCREMENT: ids are MAX + 1 under a lock)
export const insuranceCompanyRepository = namedMasterRepository({
  table: 'masterinsurancecompany',
  idColumn: 'InsurenceCompanyID',
  nameColumn: 'InsuranceCompanyName',
})

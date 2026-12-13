import 'server-only'
import { namedMasterRepository } from '@/lib/masters/named-master.repository'

// SQL for the `expensemaster` table (no AUTO_INCREMENT or key: ids are MAX + 1 under a lock).
// Saved expenses (dailyexpence.typeofexpence) store the ID.
export const expenseTypeRepository = namedMasterRepository({
  table: 'expensemaster',
  idColumn: 'ID',
  nameColumn: 'TypeOfExpense',
})

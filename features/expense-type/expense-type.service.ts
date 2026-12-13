import 'server-only'
import { namedMasterService } from '@/lib/masters/named-master.service'
import { expenseTypeRepository } from './expense-type.repository'

// Adds are checked for duplicates (ignoring case and spaces) under a lock, by the shared master service.
export const expenseTypeService = namedMasterService(expenseTypeRepository, {
  label: 'Type of expense',
  field: 'name',
})

/**
 * For the "Type of expense" dropdown, alphabetical. Fails with the real database error, so the
 * page can tell the user the list could not be loaded instead of showing an empty dropdown.
 */
export const listExpenseTypes = () => expenseTypeService.list()

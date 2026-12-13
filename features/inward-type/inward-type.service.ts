import 'server-only'
import { findInwardTypes } from './inward-type.repository'

/**
 * For the "Cash type" dropdown. Fails with the real database error, so the page
 * can tell the user the list could not be loaded instead of showing an empty dropdown.
 */
export function listInwardTypes() {
  return findInwardTypes()
}

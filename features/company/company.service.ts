import 'server-only'
import { COMPANY_ID, DEFAULT_COMPANY_NAME } from './company.constants'
import { findCompanyById } from './company.repository'

/**
 * The school's name for display. Falls back to the default instead of failing,
 * so a page can still render when the company row or the database is unavailable
 * (saving will then report the real problem).
 */
export async function getCompanyName() {
  try {
    const company = await findCompanyById(COMPANY_ID)
    return company?.name?.trim() || DEFAULT_COMPANY_NAME
  } catch (error) {
    console.error('[company.getCompanyName]', error)
    return DEFAULT_COMPANY_NAME
  }
}

import * as yup from 'yup'
import { masterName, withRecordId } from '@/lib/masters/named-master.schema'

// Shared by the Insurance company popup (client) and its actions (server), so both apply the same rules.

/** Matches `masterinsurancecompany.InsuranceCompanyName VARCHAR(250)` */
export const INSURANCE_COMPANY_NAME_MAX_LENGTH = 250

export const createInsuranceCompanySchema = yup.object({
  // The characters existing rows use, e.g. "UNITED INDIA INC COMPANY"
  name: masterName({
    label: 'Insurance company',
    max: INSURANCE_COMPANY_NAME_MAX_LENGTH,
    min: 2,
    allowedSymbols: String.raw`.,&()'/\-`,
    symbolsHint: ". , & ( ) ' / -",
  }),
})

export const updateInsuranceCompanySchema = withRecordId(createInsuranceCompanySchema)

'use server'

import {
  createNamedRecord,
  deleteNamedRecord,
  updateNamedRecord,
  type NamedMasterActionConfig,
} from '@/lib/masters/named-master.actions'
import { createInsuranceCompanySchema, updateInsuranceCompanySchema } from './insurance-company.schema'
import { insuranceCompanyService } from './insurance-company.service'

// Server Actions for the Insurance company admin page

const config: NamedMasterActionConfig = {
  name: 'insuranceCompany',
  label: 'Insurance company',
  createSchema: createInsuranceCompanySchema,
  updateSchema: updateInsuranceCompanySchema,
  service: insuranceCompanyService,
}

export async function addInsuranceCompany(input: unknown) {
  return createNamedRecord(input, config)
}

export async function updateInsuranceCompany(input: unknown) {
  return updateNamedRecord(input, config)
}

export async function deleteInsuranceCompany(input: unknown) {
  return deleteNamedRecord(input, config)
}

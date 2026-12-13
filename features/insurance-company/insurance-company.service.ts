import 'server-only'
import { namedMasterService } from '@/lib/masters/named-master.service'
import { insuranceCompanyRepository } from './insurance-company.repository'

// Company names are copied as text into insurence.companyname, so deleting or renaming one leaves old policies unchanged. (InsurenceCompanyID is the table's own spelling.)
export const insuranceCompanyService = namedMasterService(insuranceCompanyRepository, { label: 'Insurance company', field: 'name' })

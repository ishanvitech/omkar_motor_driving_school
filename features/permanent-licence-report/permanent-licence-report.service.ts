import 'server-only'
import { buildReportDocument, reportName } from '@/features/report/report.document'
import type { ReportRange } from '@/features/report/report.schema'
import { PERMANENT_LICENCE_COLUMNS } from './permanent-licence-report.constants'
import { findPermanentLicencesExpiring } from './permanent-licence-report.repository'
import type { PermanentLicenceRow } from './permanent-licence-report.types'

export async function listPermanentLicenceExpiry({ fromDate, toDate }: ReportRange): Promise<PermanentLicenceRow[]> {
  return (await findPermanentLicencesExpiring(fromDate, toDate)).map((row) => ({
    fullName: reportName(row.fullName),
    birthDate: row.birthDate ?? '',
    licenceNo: row.licenceNo ?? '',
    vehicleClass: row.vehicleClass ?? '',
    expiryDate: row.expiryDate ?? '',
  }))
}

export async function buildPermanentLicenceReport(range: ReportRange) {
  return buildReportDocument({
    name: 'Permanent Licence Expiry Report',
    ...range,
    columns: PERMANENT_LICENCE_COLUMNS,
    rows: await listPermanentLicenceExpiry(range),
    emptyMessage: 'No permanent licence expires in this period.',
  })
}

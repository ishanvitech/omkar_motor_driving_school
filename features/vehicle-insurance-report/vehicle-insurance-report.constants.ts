import type { InsuranceExpiryRow } from './vehicle-insurance-report.types'

/**
 * The report's columns, in order: the page's table and the Word / Excel files use them all.
 * `width` is the share of the page width in those files (they add up to 100). The PDF has only
 * the columns with a `pdfWidth`, its share of the PDF's width (they too add up to 100).
 */
export const INSURANCE_EXPIRY_COLUMNS: { key: keyof InsuranceExpiryRow; header: string; width: number; pdfWidth?: number }[] = [
  { key: 'ownerName', header: 'Full Name', width: 11, pdfWidth: 36 },
  { key: 'phoneNo', header: 'Phone No', width: 7, pdfWidth: 14 },
  { key: 'vehicleNo', header: 'Vehicle No', width: 8, pdfWidth: 16 },
  { key: 'insuranceFrom', header: 'Insurance From Date', width: 7, pdfWidth: 17 },
  { key: 'insuranceTo', header: 'Insurance To Date', width: 7, pdfWidth: 17 },
  { key: 'ownerPhone', header: 'Owner Phone', width: 7 },
  { key: 'registrationDate', header: 'Year of Registration', width: 7 },
  { key: 'makeModel', header: 'Make & Model', width: 12 },
  { key: 'gvw', header: 'GVW', width: 4 },
  { key: 'insuranceCompany', header: 'Ins Com Name', width: 10 },
  { key: 'policyNo', header: 'Policy No', width: 13 },
  { key: 'taxTo', header: 'Tax Exp Date', width: 7 },
]

/** /admin/vehicleInsuranceExpiryReport/download?format=pdf&fromDate=2026-01-01&toDate=2026-01-31 */
export const insuranceExpiryDownloadPath = (format: string, fromDate: string, toDate: string) =>
  `/admin/vehicleInsuranceExpiryReport/download?${new URLSearchParams({ format, fromDate, toDate })}`

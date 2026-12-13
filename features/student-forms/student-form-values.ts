import dayjs from 'dayjs'
import { COMPANY_REPORT_ADDRESS } from '@/features/company/company.constants'
import { styled, table, title } from '@/features/vehicle-forms/form-dsl'
import { formDate } from '@/features/vehicle-forms/form-values'
import type { FormBlock } from '@/features/vehicle-forms/vehicle-forms.types'
import type { StudentFormContext } from './student-forms.types'

// The values the student forms print, as plain strings, and the pieces several forms share

/** Older records store '.' for a missing name part; treated as empty */
const namePart = (part: string) => (/^[.\s]*$/.test(part) ? '' : part.trim().toUpperCase())
const join = (...parts: string[]) => parts.filter(Boolean).join(' ')

/** Whole years from the birth date to the day of enrollment */
function ageAtEnrollment(birthDate: string | null, enrollmentDate: string | null) {
  if (!birthDate) return ''
  const years = dayjs(enrollmentDate ?? undefined).diff(dayjs(birthDate), 'year')
  return years > 0 ? String(years) : ''
}

export function studentValues({ student: s }: StudentFormContext) {
  const first = namePart(s.firstName)
  const middle = namePart(s.middleName)
  const last = namePart(s.lastName)
  return {
    inwardId: String(s.inwardId),
    first,
    middle,
    last,
    /** "SANTOSH SHANTARAM ALHAT" */
    fullName: join(first, middle, last),
    /** "SANTOSH ALHAT": the middle name is the father's / husband's, printed as "S/W/D of" */
    firstLast: join(first, last),
    /** "ALHAT SANTOSH SHANTARAM", as the certificates print it */
    lastFirstMiddle: join(last, first, middle),
    permanentAddress: s.permanentAddress,
    temporaryAddress: s.temporaryAddress,
    birthDate: formDate(s.birthDate),
    /** The age saved at registration, else worked out from the dates */
    age: s.age !== null ? String(s.age) : ageAtEnrollment(s.birthDate, s.enrollmentDate),
    bloodGroup: s.bloodGroup,
    identificationMark: s.identificationMark,
    enrollmentDate: formDate(s.enrollmentDate),
    /** The classes being learnt, plus the "other" class */
    classes: [...s.classes, s.otherClass].filter(Boolean).join(', '),
    licenceType: s.licenceType,
    previousLicenceNo: s.previousLicenceNo,
    previousLicenceClass: s.previousLicenceClass,
    previousLicenceIssuedOn: formDate(s.previousLicenceIssuedOn),
    previousLicenceExpiresOn: formDate(s.previousLicenceExpiresOn),
    learningLicenceNo: s.learningLicenceNo,
    learningLicenceIssuedOn: formDate(s.learningLicenceIssuedOn),
    learningLicenceExpiresOn: formDate(s.learningLicenceExpiresOn),
  }
}

// Fixed text the old system printed on the forms

/** The licensing authority the applications are addressed to */
export const RTO_SHORT = 'DY RTO PC'
/** Who issued the driving licence, on the RDL/DDL application */
export const DL_ISSUED_BY = 'DY RTO PIMPRI CHINCHWAD'

/** The school's name and address, centred at the top */
export const letterhead = ({ companyName }: StudentFormContext, size: 'md' | 'lg' | 'xl' = 'xl'): FormBlock[] => [
  title(companyName.toUpperCase(), size),
  styled({ align: 'center', size: 'sm' }, COMPANY_REPORT_ADDRESS),
]

/** A bordered box, e.g. for the photo or a signature; `lines` sets its height */
export const box = (caption = '', lines = 6): FormBlock => {
  const above = Math.floor((lines - 1) / 2)
  return table({ widths: [100] }, ['\n'.repeat(above) + caption + '\n'.repeat(lines - 1 - above)])
}

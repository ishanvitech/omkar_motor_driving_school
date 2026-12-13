import dayjs from 'dayjs'
import type { VehicleRecord } from '@/features/vehicle/vehicle.types'
import type { FormValue } from './vehicle-forms.types'

// The values form definitions print, e.g. field(v.chassisNo). All read from FormContext.

/** 'YYYY-MM-DD' → 'DD/MM/YYYY'; '' when there is no date */
export const formDate = (value: string | null) => (value ? dayjs(value).format('DD/MM/YYYY') : '')

/** Older records store '.' for a missing middle or last name; treated as empty */
const namePart = (part: string) => (/^[.\s]*$/.test(part) ? '' : part.trim())

export const ownerFullName = (v: VehicleRecord) =>
  [v.ownerFirstName, v.ownerMiddleName, v.ownerLastName].map(namePart).filter(Boolean).join(' ')

/** Father's/husband's name: the middle and last name (Maharashtrian naming) */
export const ownerRelationName = (v: VehicleRecord) =>
  [v.ownerMiddleName, v.ownerLastName].map(namePart).filter(Boolean).join(' ')

/** Whole years from the birth date to today, e.g. '34 Years'; '' when no birth date is saved */
export function ownerAge(v: VehicleRecord) {
  if (!v.birthDate) return ''
  const years = dayjs().diff(dayjs(v.birthDate), 'year')
  return years > 0 ? `${years} Years` : ''
}

const of = (pick: (vehicle: VehicleRecord) => string): FormValue => ({ vehicle }) => pick(vehicle)
const dateOf = (pick: (vehicle: VehicleRecord) => string | null): FormValue => ({ vehicle }) => formDate(pick(vehicle))

export const v = {
  vehicleNo: of((x) => x.vehicleNo),
  ownerName: of(ownerFullName),
  relationName: of(ownerRelationName),
  age: of(ownerAge),
  address: of((x) => x.address),
  mobileNo: of((x) => x.mobileNo),
  region: of((x) => x.region),
  vehicleClass: of((x) => x.vehicleClass),
  make: of((x) => x.make),
  model: of((x) => x.model),
  bodyType: of((x) => x.bodyType),
  chassisNo: of((x) => x.chassisNo),
  engineNo: of((x) => x.engineNo),
  seatingCapacity: of((x) => x.seatingCapacity),
  /** Registered laden weight = gross vehicle weight */
  rlw: of((x) => x.rlw),
  /** Unladen weight */
  uw: of((x) => x.uw),
  /** Load capacity (pay load) */
  lc: of((x) => x.lc),
  registrationDate: dateOf((x) => x.registrationDate),
  taxFrom: dateOf((x) => x.taxFrom),
  taxTo: dateOf((x) => x.taxTo),
  insuranceCompany: of((x) => x.insuranceCompany),
  policyNo: of((x) => x.policyNo),
  insuranceFrom: dateOf((x) => x.insuranceFrom),
  insuranceTo: dateOf((x) => x.insuranceTo),
  permitNo: of((x) => x.regionalPermitNo),
  permitFrom: dateOf((x) => x.regionalPermitFrom),
  permitTo: dateOf((x) => x.regionalPermitTo),
  fitnessFrom: dateOf((x) => x.fitnessFrom),
  fitnessTo: dateOf((x) => x.fitnessTo),
  pucFrom: dateOf((x) => x.pucFrom),
  pucTo: dateOf((x) => x.pucTo),
  professionalTaxTo: dateOf((x) => x.professionalTaxTo),
  taxType: (({ taxTypeName }) => taxTypeName) as FormValue,
  companyName: (({ companyName }) => companyName) as FormValue,
  today: (({ today }) => today) as FormValue,
  /** Parts of today's date, e.g. '05', '12', '2026' */
  todayDay: (({ today }) => today.slice(0, 2)) as FormValue,
  todayMonth: (({ today }) => today.slice(3, 5)) as FormValue,
  todayYear: (({ today }) => today.slice(6)) as FormValue,
}

// Fixed text the old system printed on the forms

/** "In the State of" on the national permit forms */
export const ALL_INDIA_PERMIT = 'ALL INDIA PERMIT'
/** The school's agent, named on the Letter of Authority */
export const AGENT_NAME = 'DEEPAK M. KHURPE'
export const AGENT_ADDRESS = 'A/P-CHIKHALI,TAL-HAVELI,DIST-PUNE'

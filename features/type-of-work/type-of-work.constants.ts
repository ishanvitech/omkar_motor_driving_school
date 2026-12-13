// `typeofwork.StudentORVehicle` stores who the work is for as a number.
// There is no lookup table for it; the codes were confirmed from the existing rows
// (1 = licence work like "MOTOR CYCLE WITH GEAR", 2 = RTO work like "Smart Card", "DRC").

export const WORK_OF_OPTIONS = ['Student', 'Vehicle'] as const

export type WorkOf = (typeof WORK_OF_OPTIONS)[number]

export const WORK_OF_CODES: Record<WorkOf, number> = {
  Student: 1,
  Vehicle: 2,
}

/** The label for a stored code, or null for an unknown/empty code */
export function workOfFromCode(code: number | null): WorkOf | null {
  return WORK_OF_OPTIONS.find((option) => WORK_OF_CODES[option] === code) ?? null
}

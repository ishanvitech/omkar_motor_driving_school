// The licence types: the rows of `licencemaster`, which never change. studenttransaction.Typeofwork
// stores the id. The old system's rules refer to ids 1 and 3, so they're kept as constants.

export const LEARNING_LICENCE_ID = 1
export const PERMANENT_LICENCE_ID = 2
export const RDL_DDL_ID = 3

export const LICENCE_TYPES = [
  { id: LEARNING_LICENCE_ID, name: 'Learning Licence' },
  { id: PERMANENT_LICENCE_ID, name: 'Permanent Licence' },
  { id: RDL_DDL_ID, name: 'RDL/DDL' },
] as const

export const LICENCE_TYPE_IDS = LICENCE_TYPES.map((type) => type.id) as number[]

export const licenceTypeName = (id: number) => LICENCE_TYPES.find((type) => type.id === id)?.name ?? ''

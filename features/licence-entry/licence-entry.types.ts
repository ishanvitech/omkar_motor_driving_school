/** The student a licence is entered for: their `cashinward` entry (IsStudentOrVehicle = 1) */
export interface LicenceStudent {
  inwardId: number
  firstName: string
  middleName: string
  lastName: string
  /** 'YYYY-MM-DD' */
  birthDate: string | null
  /** The classes they enrolled for (cashinward.TypeOfWork), preselected on the form */
  classes: string[]
  /** Whether they registered for RDL/DDL (student.rdlddl = 'Yes') */
  rdlDdl: boolean
}

/** A saved row of `studenttransaction` */
export interface LicenceEntry {
  id: number
  inwardId: number
  licenceTypeId: number
  licenceNo: string
}

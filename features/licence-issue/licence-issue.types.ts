/** A licence entered for the student (a `studenttransaction` row) */
export interface StudentLicence {
  /** TransID */
  id: number
  licenceTypeId: number
  licenceType: string
  licenceNo: string
  classes: string
  /** When the RTO issued it, 'YYYY-MM-DD' */
  rtoIssueDate: string | null
  issued: boolean
  /** When the school handed it to the student, 'YYYY-MM-DD' */
  issuedOn: string | null
}

/** The student a licence is handed over to, with their fees and licences */
export interface LicenceIssueStudent {
  inwardId: number
  firstName: string
  middleName: string
  lastName: string
  /** 'YYYY-MM-DD' */
  birthDate: string | null
  /** Fees still to pay */
  balanceAmount: number
  /** Oldest first */
  licences: StudentLicence[]
}

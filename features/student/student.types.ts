/** One row of the Search Student results (from the `student` table) */
export interface StudentSearchResult {
  studentId: number
  inwardId: number | null
  /** student.dateofenroll, 'YYYY-MM-DD' (same day as cashinward.Dateofwork) */
  dateOfWork: string | null
  firstName: string
  middleName: string
  lastName: string
  /** 'YYYY-MM-DD' */
  birthDate: string | null
}

/** The middle / last names available once a first name (and optionally middle name) is chosen */
export interface StudentNameOptions {
  middleNames: string[]
  lastNames: string[]
}

/** A row of the Students table on the Student Registration page */
export interface StudentListRow {
  studentId: number
  inwardId: number | null
  fullName: string
  /** '' when none is stored */
  mobileNo: string
  /** 'YYYY-MM-DD' */
  birthDate: string | null
  /** student.dateofenroll, 'YYYY-MM-DD' */
  enrollmentDate: string | null
  /** studentenrolldetails.classofvehical */
  vehicleClass: string
  /** studentenrolldetails.learninglicno */
  learningLicenceNo: string
}

export interface StudentPage {
  rows: StudentListRow[]
  total: number
}

/**
 * A registered student, read from `student`, `studentenrolldetails` (one row each per inward ID)
 * and `cashinward` (the fees). Dates are 'YYYY-MM-DD' or null; anything missing is ''.
 */
export interface StudentRecord {
  inwardId: number
  enrollmentDate: string | null
  rdlDdl: boolean
  firstName: string
  middleName: string
  lastName: string
  relation: string
  /** '' when none is stored */
  mobileNo: string
  birthDate: string | null
  /** student.age, as saved at registration; null when not stored */
  age: number | null
  permanentAddress: string
  temporaryAddress: string
  email: string
  bloodGroup: string
  identificationMark: string
  qualification: string
  hasPreviousLicence: boolean
  previousLicenceClass: string
  previousLicenceNo: string
  previousLicenceIssuedOn: string | null
  previousLicenceExpiresOn: string | null
  learningLicenceNo: string
  learningLicenceIssuedOn: string | null
  learningLicenceExpiresOn: string | null
  /** cashinward.TotalAmount */
  totalAmount: number
  /** The payments in inwarddetails, added up */
  paidAmount: number
  /** studentenrolldetails.classofvehical, split at the commas */
  classes: string[]
  otherClass: string
  /** 'Transport', 'Non Transport' or '' */
  licenceType: '' | 'Transport' | 'Non Transport'
  acceptedBy: string
}

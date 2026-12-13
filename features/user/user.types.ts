/** A user as returned to the admin pages — never includes the password */
export interface User {
  id: number
  userName: string
  firstName: string
  middleName: string
  lastName: string
  isActive: boolean
  branchId: number
}

/** A row of the Users table. Never includes the password. */
export interface UserListRow {
  id: number
  userName: string
  fullName: string
  /** '' when none is stored */
  mobileNo: string
  email: string
  /** The user's branch names, comma-separated if they have several */
  branch: string
  status: 'Active' | 'Inactive'
}

/** What login needs from `usermaster`. Server-only: holds the stored password. */
export interface LoginUserRow {
  id: number
  userName: string
  /** A bcrypt hash for users created by this app; plain text for older users */
  storedPassword: string
  /** TINYINT(1): 1 = active */
  isActive: number
}

/** What is written to `usermaster` + `userbranchrolemapping` */
export interface NewUserRow {
  id: number
  userName: string
  passwordHash: string
  firstName: string
  middleName: string
  lastName: string
  email: string | null
  address: string
  /** Digits only — the phone columns are BIGINT */
  mobileNo: string
  officePhoneNo: string | null
  homePhoneNo: string | null
  /** 'YYYY-MM-DD' */
  birthDate: string | null
  isActive: boolean
  branchId: number
  roleId: number
}

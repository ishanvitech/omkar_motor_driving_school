/** `rolemaster` RoleID given to every user created from Add User ("User") */
export const DEFAULT_ROLE_ID = 4

/** bcrypt only uses the first 72 bytes of a password, so longer ones are rejected */
export const PASSWORD_MAX_LENGTH = 72
export const PASSWORD_MIN_LENGTH = 6

/** Column sizes in `usermaster` */
export const USER_FIELD_MAX_LENGTH = {
  userName: 50,
  name: 100,
  email: 70,
  address: 300,
} as const

export const BCRYPT_ROUNDS = 10

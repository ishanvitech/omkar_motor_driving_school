import 'server-only'
import bcrypt from 'bcryptjs'
import { conflictError, notFoundError } from '@/lib/actions/app-error'
import { transaction } from '@/lib/db/query'
import { branchRepository } from '@/features/branch/branch.repository'
import { BCRYPT_ROUNDS, DEFAULT_ROLE_ID } from './user.constants'
import { findUserByUserName, findUsers, insertUser, lockNextUserId } from './user.repository'
import { phoneDigits, type CreateUserInput } from './user.schema'
import type { User, UserListRow } from './user.types'

// Business rules for users. Throws AppError for expected failures (shown to the user).

/** For the Users table */
export async function listUsers(): Promise<UserListRow[]> {
  const rows = await findUsers()
  return rows.map(({ isActive, mobileNo, ...row }) => ({
    ...row,
    // Old rows store a missing phone as 0 or -1
    mobileNo: Number(mobileNo) > 0 ? String(mobileNo) : '',
    status: isActive ? 'Active' : 'Inactive',
  }))
}

/** Adds a user with their branch (role "User") and returns them, without the password */
export async function createUser(input: CreateUserInput): Promise<User> {
  // Hash before opening the transaction: bcrypt is deliberately slow and shouldn't hold the lock
  const passwordHash = await bcrypt.hash(input.password, BCRYPT_ROUNDS)

  return transaction(async (db) => {
    // Scoped to the school's company by the repository
    const branch = await branchRepository.findById(input.branchId, db)
    if (!branch) {
      throw notFoundError('The selected branch no longer exists. Reload the page and pick another.')
    }

    // Lock first, then check the user name: two saves of the same name at the same time
    // are serialised, so the second one sees the first and is rejected.
    const id = await lockNextUserId(db)

    const existing = await findUserByUserName(input.userName, db)
    if (existing) {
      throw conflictError(`User name "${existing.userName}" is already taken.`, {
        userName: 'This user name is already taken.',
      })
    }

    await insertUser(
      {
        id,
        userName: input.userName,
        passwordHash,
        firstName: input.firstName,
        middleName: input.middleName,
        lastName: input.lastName,
        email: input.email || null,
        address: input.address,
        mobileNo: phoneDigits(input.mobileNo) as string,
        officePhoneNo: phoneDigits(input.officePhoneNo),
        homePhoneNo: phoneDigits(input.homePhoneNo),
        birthDate: input.birthDate || null,
        isActive: input.isActive,
        branchId: branch.id,
        roleId: DEFAULT_ROLE_ID,
      },
      db,
    )

    return {
      id,
      userName: input.userName,
      firstName: input.firstName,
      middleName: input.middleName,
      lastName: input.lastName,
      isActive: input.isActive,
      branchId: branch.id,
    }
  })
}

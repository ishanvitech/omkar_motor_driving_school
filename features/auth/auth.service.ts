import 'server-only'
import { createHash, timingSafeEqual } from 'node:crypto'
import bcrypt from 'bcryptjs'
import { AppError } from '@/lib/actions/app-error'
import { findUsersForLogin } from '@/features/user/user.repository'

// Login against `usermaster`. Passwords are stored two ways:
//   - bcrypt hashes, for users created by this app (Add User)
//   - plain text, for the older users. They are compared as-is and left unchanged, because the
//     column was only widened (not migrated); hash them later to remove plain text entirely.

const BCRYPT_HASH = /^\$2[aby]\$\d{2}\$/

// Compared against when no user matches, so an unknown user name takes as long as a wrong password
const DUMMY_HASH = bcrypt.hashSync('not-a-real-password', 10)

const invalidCredentials = () => new AppError('INVALID_CREDENTIALS', 'Incorrect user name or password.')

/** Constant-time comparison for legacy plain-text passwords (hashing first makes the lengths equal) */
function plainTextMatches(password: string, stored: string) {
  const digest = (value: string) => createHash('sha256').update(value, 'utf8').digest()
  return timingSafeEqual(digest(password), digest(stored))
}

async function passwordMatches(password: string, stored: string) {
  if (BCRYPT_HASH.test(stored)) return bcrypt.compare(password, stored)
  // Do the same bcrypt work as the other paths: otherwise a fast reply would reveal that the
  // user name exists (and has a plain-text password)
  await bcrypt.compare(password, DUMMY_HASH)
  return plainTextMatches(password, stored)
}

/**
 * Returns the user's id when the user name (or email) and password are right and the account is active.
 * Unknown user and wrong password give the same message, so the form doesn't reveal which accounts exist.
 */
export async function authenticateUser(identifier: string, password: string) {
  const matches = await findUsersForLogin(identifier)

  if (matches.length !== 1) {
    await bcrypt.compare(password, DUMMY_HASH)
    if (matches.length > 1) {
      // Only reachable by email: several users share it, so it can't say who is signing in
      throw new AppError(
        'INVALID_CREDENTIALS',
        'More than one user has this email address. Sign in with your user name instead.',
      )
    }
    throw invalidCredentials()
  }

  const [user] = matches
  if (!(await passwordMatches(password, user.storedPassword))) throw invalidCredentials()

  // Checked after the password, so this message is only shown to someone who knows it
  if (!user.isActive) {
    throw new AppError('INVALID_CREDENTIALS', 'Your account is inactive. Please contact the administrator.')
  }

  return user.id
}

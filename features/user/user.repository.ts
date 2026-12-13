import 'server-only'
import { execute, query, queryOne, type Db } from '@/lib/db/query'
import type { LoginUserRow, NewUserRow, UserListRow } from './user.types'

// SQL for `usermaster` and `userbranchrolemapping`. No business rules here — see user.service.ts.

const SELECT_LOGIN_USER = `SELECT UserID AS id, TRIM(UserName) AS userName, Password AS storedPassword,
  IsActive AS isActive FROM usermaster`

/**
 * Users matching a login identifier: the user name (case-insensitive), or the email when the
 * identifier contains "@". Returns up to 2 rows, so the caller can refuse an email that several
 * users share instead of signing in as an arbitrary one of them.
 */
export function findUsersForLogin(identifier: string, db?: Db) {
  return identifier.includes('@')
    ? query<LoginUserRow>(
        `${SELECT_LOGIN_USER} WHERE Email IS NOT NULL AND TRIM(Email) <> '' AND TRIM(Email) = ? LIMIT 2`,
        [identifier],
        db,
      )
    : query<LoginUserRow>(`${SELECT_LOGIN_USER} WHERE TRIM(UserName) = ? LIMIT 2`, [identifier], db)
}

/** Every user, for the Users table. Some users are linked to the same branch twice, hence DISTINCT. */
export function findUsers(db?: Db) {
  return query<Omit<UserListRow, 'mobileNo' | 'status'> & { mobileNo: number | string | null; isActive: number }>(
    `SELECT u.UserID AS id, TRIM(u.UserName) AS userName,
            CONCAT_WS(' ', TRIM(u.FirstName), NULLIF(TRIM(u.MiddleName), ''), TRIM(u.LastName)) AS fullName,
            u.MobileNo AS mobileNo, TRIM(COALESCE(u.Email, '')) AS email, u.IsActive AS isActive,
            COALESCE((SELECT GROUP_CONCAT(DISTINCT TRIM(b.branchname) ORDER BY b.branchname SEPARATOR ', ')
                      FROM userbranchrolemapping m JOIN branch b ON b.BranchID = m.BranchID
                      WHERE m.UserID = u.UserID), '') AS branch
     FROM usermaster u
     ORDER BY u.UserID`,
    [],
    db,
  )
}

/** Case-insensitive (utf8mb4_0900_ai_ci collation); ignores stray spaces in stored names */
export function findUserByUserName(userName: string, db?: Db) {
  return queryOne<{ id: number; userName: string }>(
    'SELECT UserID AS id, TRIM(UserName) AS userName FROM usermaster WHERE TRIM(UserName) = ? LIMIT 1',
    [userName],
    db,
  )
}

/**
 * The next free UserID. UserID is the primary key but not AUTO_INCREMENT, so ids are MAX + 1.
 * FOR UPDATE locks the rows it reads, so call this inside a transaction:
 * a second save waits until the first one commits instead of getting the same id.
 */
export async function lockNextUserId(db: Db) {
  const row = await queryOne<{ nextId: number }>(
    'SELECT COALESCE(MAX(UserID), 0) + 1 AS nextId FROM usermaster FOR UPDATE',
    [],
    db,
  )
  return Number(row?.nextId ?? 1)
}

/** Inserts the user and their branch/role link. Call inside a transaction so both or neither are saved. */
export async function insertUser(user: NewUserRow, db: Db) {
  await execute(
    `INSERT INTO usermaster
       (UserID, UserName, Password, FirstName, MiddleName, LastName, Email, Address,
        MobileNo, OfficePhoneNo, HomePhoneNo, DOB, IsActive)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      user.id,
      user.userName,
      user.passwordHash,
      user.firstName,
      user.middleName,
      user.lastName,
      user.email,
      user.address,
      user.mobileNo,
      user.officePhoneNo,
      user.homePhoneNo,
      user.birthDate,
      user.isActive,
    ],
    db,
  )
  await execute(
    'INSERT INTO userbranchrolemapping (UserID, RoleID, BranchID) VALUES (?, ?, ?)',
    [user.id, user.roleId, user.branchId],
    db,
  )
}

/** The branch the user works at (the first one if they have several), or null */
export async function findUserBranchId(userId: number, db?: Db) {
  const row = await queryOne<{ branchId: number }>(
    'SELECT BranchID AS branchId FROM userbranchrolemapping WHERE UserID = ? ORDER BY BranchID LIMIT 1',
    [userId],
    db,
  )
  return row ? Number(row.branchId) : null
}

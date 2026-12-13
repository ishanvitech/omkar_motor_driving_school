import 'server-only'
import { query, type Db } from '@/lib/db/query'
import type { InwardType } from './inward-type.types'

// SQL for the `inwardtypemaster` table (read-only: the list is fixed, not edited from the app)

/** In id order, so "Cash" (1) comes first and is the default */
export function findInwardTypes(db?: Db) {
  return query<InwardType>(
    `SELECT InwardTypeID AS id, TRIM(InwardTypeName) AS name FROM inwardtypemaster
     WHERE InwardTypeName IS NOT NULL AND TRIM(InwardTypeName) <> ''
     ORDER BY InwardTypeID`,
    [],
    db,
  )
}

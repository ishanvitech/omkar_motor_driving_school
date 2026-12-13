import type { NamedRecord } from '@/lib/masters/named-master.repository'

/** A row of the `documentmaster` table. Not called `Document`, which is the browser's DOM type. */
export type DocumentMaster = NamedRecord

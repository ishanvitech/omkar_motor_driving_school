import type { WorkOf } from './type-of-work.constants'

/** A row of the `typeofwork` table */
export interface TypeOfWork {
  id: number
  name: string
  /** Rupees, up to 2 decimals */
  fees: number
  /** null when the stored StudentORVehicle code is empty or unknown */
  workOf: WorkOf | null
}

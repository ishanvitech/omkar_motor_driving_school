/** Cash received from a party, as saved in `cashinward` (with its payment in `inwarddetails`) */
export interface ReceivedCash {
  inwardId: number
  /** The party's name, e.g. "Vishal" */
  receivedFrom: string
  /** 'YYYY-MM-DD' */
  receivedDate: string
  amount: number
}

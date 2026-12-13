import 'server-only'
import { execute, type Db } from '@/lib/db/query'

// SQL for cash received from a party: a `cashinward` row with IsStudentOrVehicle = 3, whose
// RecievedForm is the party's `cashfrommaster.id`. The money itself is a row in `inwarddetails`.

/** `cashinward.Firstname` is VARCHAR(100); a party's name can be 150 */
const NAME_MAX_LENGTH = 100

export function insertPartyInward(
  row: {
    inwardId: number
    inwardTypeId: number
    partyId: number
    partyName: string
    receivedDate: string
    typeOfWork: string
    amount: number
    registeredBy: number
    branchId: number | null
  },
  db: Db,
) {
  // The other columns are left as the old sp_CashInward_Insert left them: no address, phone or vehicle
  return execute(
    `INSERT INTO cashinward
       (InwardId, InwardTypeID, Firstname, Middlename, Lastname, Address1, Phoneno, Dateofwork, TypeOfWork,
        Docsubmitted, vehicleno, class, IsSubmitted, IsReady, Isissued, Issuedto, pendingresons, TotalAmount,
        RecievedForm, IsStudentOrVehicle, RegisteredBy, ChequeNoBankName, Phone2, BranchID)
     VALUES (?, ?, ?, '', '', '', -1, ?, ?, '', '', '', '', '', '', '', '', ?, ?, 3, ?, '', -1, ?)`,
    [
      row.inwardId, row.inwardTypeId, row.partyName.slice(0, NAME_MAX_LENGTH), row.receivedDate, row.typeOfWork,
      row.amount, row.partyId, row.registeredBy, row.branchId,
    ],
    db,
  )
}

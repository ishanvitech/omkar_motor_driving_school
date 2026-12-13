import { connection } from 'next/server'
import { listCashParties } from '@/features/cash-party/cash-party.service'
import { listInwardTypes } from '@/features/inward-type/inward-type.service'
import { ReceivedCashForm } from './received-cash-form'

export default async function ReceivedCashPage() {
  // Read the lists on every request, not once at build time
  await connection()

  // Loaded in parallel; if one list fails the form still renders and that dropdown explains the problem
  const [parties, inwardTypes] = await Promise.allSettled([listCashParties(), listInwardTypes()])
  if (parties.status === 'rejected') console.error('[receivedCash.listCashParties]', parties.reason)
  if (inwardTypes.status === 'rejected') console.error('[receivedCash.listInwardTypes]', inwardTypes.reason)

  return (
    <ReceivedCashForm
      parties={parties.status === 'fulfilled' ? parties.value : []}
      partiesError={parties.status === 'rejected' ? 'Could not load the party list. Please reload the page.' : null}
      inwardTypes={inwardTypes.status === 'fulfilled' ? inwardTypes.value : []}
      inwardTypesError={
        inwardTypes.status === 'rejected' ? 'Could not load the cash types. Please reload the page.' : null
      }
    />
  )
}

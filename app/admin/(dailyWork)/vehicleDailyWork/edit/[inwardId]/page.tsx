import Link from 'next/link'
import { connection } from 'next/server'
import { AppError } from '@/lib/actions/app-error'
import { getVehicleWork } from '@/features/vehicle-work/vehicle-work.service'
import { VehicleDailyWorkForm } from '../../vehicle-daily-work-form'
import { loadVehicleDailyWorkLists } from '../../vehicle-daily-work-lists'

/** The entry, or null when there is none; any other failure goes to error.tsx */
async function findEntry(inwardId: string) {
  if (!/^\d{1,15}$/.test(inwardId)) return null
  try {
    return await getVehicleWork(Number(inwardId))
  } catch (error) {
    if (error instanceof AppError && error.code === 'NOT_FOUND') return null
    throw error
  }
}

export default async function EditVehicleDailyWorkPage({ params }: { params: Promise<{ inwardId: string }> }) {
  // Read on every request, not once at build time
  await connection()

  const { inwardId } = await params
  const [entry, lists] = await Promise.all([findEntry(inwardId), loadVehicleDailyWorkLists()])

  if (!entry) {
    return (
      <div role="alert" className="mt-6 rounded-2xl bg-background p-8 text-center">
        <h1 className="font-heading text-xl font-bold">Vehicle entry not found</h1>
        <p className="mt-2 text-sm text-muted-foreground">No vehicle entry has inward ID {decodeURIComponent(inwardId)}.</p>
        <Link href="/admin/vehicleDailyWork" className="mt-5 inline-block text-sm font-medium text-primary hover:underline">
          Back to vehicle daily work
        </Link>
      </div>
    )
  }

  // The key gives another entry a fresh form
  return <VehicleDailyWorkForm key={entry.inwardId} {...lists} entry={entry} />
}

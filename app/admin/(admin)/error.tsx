'use client' // Error boundaries must be Client Components

import { useEffect } from 'react'
import { RotateCw } from 'lucide-react'
import { Button } from '@/components/ui/button'

// Shown inside the admin shell (sidebar and header stay) when an admin page fails to load,
// e.g. the database is unreachable while reading a list. Details stay in the server log.
export default function AdminPageError({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <div role="alert" className="mt-6 rounded-2xl bg-background p-8 text-center">
      <h1 className="font-heading text-xl font-bold">This page couldn&apos;t be loaded</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        The data could not be read from the database. Check the connection and try again.
      </p>
      <Button type="button" size="lg" className="mt-5" onClick={() => retry()}>
        <RotateCw />
        Try again
      </Button>
    </div>
  )
}

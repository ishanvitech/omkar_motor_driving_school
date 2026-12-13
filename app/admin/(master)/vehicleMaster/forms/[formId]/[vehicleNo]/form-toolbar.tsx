'use client'

import { FileSpreadsheet, FileText, FileType, Printer, X } from 'lucide-react'
import { Button, buttonVariants } from '@/components/ui/button'
import type { VehicleFormFormat } from '@/features/vehicle-forms/vehicle-forms.constants'

const DOWNLOADS: { format: VehicleFormFormat; label: string; Icon: typeof FileText }[] = [
  { format: 'pdf', label: 'PDF', Icon: FileText },
  { format: 'docx', label: 'Word', Icon: FileType },
  { format: 'xlsx', label: 'Excel', Icon: FileSpreadsheet },
]

/** Print / download / close bar above the form; hidden when printing */
export function FormToolbar({ title, downloadPath }: { title: string; downloadPath: string }) {
  return (
    <div className="sticky top-0 z-10 flex flex-wrap items-center gap-2 border-b bg-background px-5 py-3 shadow-sm print:hidden">
      <h1 className="mr-auto font-heading text-base font-semibold">{title}</h1>
      <Button type="button" size="lg" onClick={() => window.print()}>
        <Printer />
        Print
      </Button>
      {DOWNLOADS.map(({ format, label, Icon }) => (
        // A plain link: the server answers with the file as a download, so the page stays as it is
        <a key={format} href={`${downloadPath}?format=${format}`} className={buttonVariants({ variant: 'outline', size: 'lg' })}>
          <Icon />
          {label}
        </a>
      ))}
      <Button type="button" size="lg" variant="ghost" onClick={() => window.close()} aria-label="Close">
        <X />
      </Button>
    </div>
  )
}

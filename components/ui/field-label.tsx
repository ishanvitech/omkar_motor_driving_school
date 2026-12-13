import type { ReactNode } from 'react'

/** Static label that sits above a form field */
export function FieldLabel({
  id,
  htmlFor,
  required,
  children,
}: {
  id?: string
  htmlFor?: string
  required?: boolean
  children: ReactNode
}) {
  return (
    <label id={id} htmlFor={htmlFor} className="mb-1.5 block text-sm font-medium text-foreground">
      {children}
      {required && <span className="text-red-600"> *</span>}
    </label>
  )
}

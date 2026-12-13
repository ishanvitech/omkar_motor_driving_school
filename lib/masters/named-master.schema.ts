import * as yup from 'yup'
import { requiredText } from '@/lib/validation'

// Shared validation pieces for master records (client + server)

/** The id sent with edit/delete requests */
export const recordId = () =>
  yup.number().typeError('Invalid record.').integer('Invalid record.').positive('Invalid record.').required('Invalid record.')

/** Delete requests carry only the id */
export const deleteRecordSchema = yup.object({ id: recordId() })

/** Adds the record id to a create schema, giving the matching update schema */
export const withRecordId = <S extends yup.AnyObjectSchema>(schema: S) => schema.shape({ id: recordId() })

interface NameFieldOptions {
  label: string
  max: number
  min?: number
  /** Characters allowed after the first letter/number, as a regex character-class body */
  allowedSymbols: string
  /** The same symbols, written out for the error message */
  symbolsHint: string
}

/**
 * A required master name: trimmed, inner spaces collapsed ("  TATA   909 " → "TATA 909") so spacing
 * differences don't create duplicates, length-checked, and limited to letters, numbers, spaces and
 * the symbols existing rows use.
 */
export function masterName({ label, max, min = 2, allowedSymbols, symbolsHint }: NameFieldOptions) {
  return requiredText(label)
    .transform((value: unknown) => (typeof value === 'string' ? value.replace(/\s+/g, ' ') : value))
    .min(min, `${label} must be at least ${min} characters.`)
    .max(max, `${label} must be ${max} characters or fewer.`)
    .matches(new RegExp(`^[\\p{L}\\p{N}][\\p{L}\\p{N} ${allowedSymbols}]*$`, 'u'), {
      message: `${label} can only contain letters, numbers, spaces and ${symbolsHint}`,
      excludeEmptyString: true,
    })
}

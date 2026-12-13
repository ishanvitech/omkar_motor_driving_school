'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import type { FormikProps, FormikValues } from 'formik'
import { callAction, type ActionResult } from './action-result'
import { useActionFeedback } from './use-action-feedback'

/** How long typing must pause before the inward ID is looked up */
const LOOKUP_DELAY_MS = 700

/**
 * Loads a record as an inward ID is typed (the old pages' AutoPostBack on the Inward ID box).
 * The lookup runs once typing pauses, or straight away on Enter. Only the latest lookup may fill
 * the form, and the shown record is cleared as soon as the typed ID no longer matches it.
 *
 *   const lookup = useInwardLookup(formik, 'inwardId', (inwardId) => loadX({ inwardId }))
 *   <Input {...fieldProps(formik, 'inwardId')} {...lookup.inputProps} />
 */
export function useInwardLookup<T extends { inwardId: number }, V extends FormikValues>(
  formik: FormikProps<V>,
  field: keyof V & string,
  load: (inwardId: string) => Promise<ActionResult<T>>,
  onLoaded?: (record: T) => void,
) {
  const { handleResult } = useActionFeedback()
  // The record for the inward ID in the form; null until one is loaded
  const [record, setRecord] = useState<T | null>(null)
  const [loading, setLoading] = useState(false)
  const latestLookup = useRef(0)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)

  // Stop a pending lookup when leaving the page
  useEffect(() => () => clearTimeout(timer.current), [])

  const lookUp = useCallback(
    async (value: string) => {
      clearTimeout(timer.current)
      const inwardId = value.trim()
      if (record && String(record.inwardId) === inwardId) return
      if (!/^\d+$/.test(inwardId)) {
        formik.setFieldTouched(field, true, false)
        formik.setFieldError(field, inwardId ? 'Enter a valid inward ID.' : 'Enter an inward ID.')
        return
      }

      const lookup = ++latestLookup.current
      setLoading(true)
      const result = await callAction(() => load(inwardId))
      if (lookup !== latestLookup.current) return
      setLoading(false)
      handleResult(result, formik)
      if (result.success) {
        setRecord(result.data)
        onLoaded?.(result.data)
      }
    },
    [field, formik, handleResult, load, onLoaded, record],
  )

  function onChange(event: React.ChangeEvent<HTMLInputElement>) {
    formik.handleChange(event)
    const value = event.target.value
    // The shown record belongs to the old ID; a pending lookup is for it too
    if (record && value.trim() !== String(record.inwardId)) setRecord(null)
    latestLookup.current++
    setLoading(false)
    clearTimeout(timer.current)
    if (value.trim()) timer.current = setTimeout(() => lookUp(value), LOOKUP_DELAY_MS)
  }

  function onKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    // Enter looks the record up straight away instead of submitting the form
    if (event.key === 'Enter') {
      event.preventDefault()
      lookUp(String(formik.values[field] ?? ''))
    }
  }

  return { record, setRecord, loading, lookUp, inputProps: { onChange, onKeyDown, inputMode: 'numeric' as const } }
}

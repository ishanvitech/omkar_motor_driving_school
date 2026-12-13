'use client'

import { useCallback } from 'react'
import { useRouter } from 'next/navigation'
import type { FormikErrors, FormikHelpers, FormikValues } from 'formik'
import { toast } from 'react-toastify'
import type { ActionResult } from './action-result'

const LOGIN_PATH = '/admin/login'

/**
 * Turns a Server Action result into what the user sees:
 * - success → success toast
 * - failure → error toast, plus field errors shown on the matching inputs
 * - expired session → error toast, then the login page (the toast stays visible,
 *   since the ToastContainer lives in the admin layout that both pages share)
 */
export function useActionFeedback() {
  const router = useRouter()

  /** Returns true when the action succeeded */
  const handleResult = useCallback(
    <T, V extends FormikValues>(result: ActionResult<T>, formik?: Pick<FormikHelpers<V>, 'setErrors'>) => {
      if (result.success) {
        toast.success(result.message)
        return true
      }

      // Same id → a repeated failure replaces the toast instead of stacking duplicates
      toast.error(result.message, { toastId: `${result.code}:${result.message}` })
      if (result.fieldErrors && formik) formik.setErrors(result.fieldErrors as FormikErrors<V>)
      if (result.code === 'UNAUTHORIZED') router.replace(LOGIN_PATH)
      return false
    },
    [router],
  )

  return { handleResult }
}

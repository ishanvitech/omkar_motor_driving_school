'use client'

import { type Dayjs } from 'dayjs'
import { useFormik } from 'formik'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowLeft, Save, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import InputCheckbox from '@/components/ui/checkbox'
import { DatePicker } from '@/components/ui/date-picker'
import { Input } from '@/components/ui/input'
import { Select, type SelectOption } from '@/components/ui/select'
import { callAction } from '@/lib/actions/action-result'
import { useActionFeedback } from '@/lib/actions/use-action-feedback'
import { dateFieldProps, fieldProps } from '@/lib/form-fields'
import { addUser } from '@/features/user/user.actions'
import { PASSWORD_MAX_LENGTH, USER_FIELD_MAX_LENGTH } from '@/features/user/user.constants'
import { addUserFormSchema } from '@/features/user/user.schema'

/** The users list, where "Back", Cancel and a successful save go */
const USERS_PATH = '/admin/addUser'

const emptyForm = {
  userName: '',
  password: '',
  confirmPassword: '',
  firstName: '',
  middleName: '',
  lastName: '',
  birthDate: null as Dayjs | null,
  email: '',
  address: '',
  mobileNo: '',
  officePhoneNo: '',
  homePhoneNo: '',
  // BranchID from the branch table, as a string for the Select
  branch: '',
  isActive: false,
}

type FieldName = keyof typeof emptyForm

// Server field names that differ from the form's, so their errors land on the right input
const SERVER_FIELD_TO_FORM: Record<string, FieldName> = { branchId: 'branch' }

export function AddUserForm({ branchOptions }: { branchOptions: SelectOption[] }) {
  const router = useRouter()
  const { handleResult } = useActionFeedback()
  const initialValues = { ...emptyForm, branch: branchOptions[0]?.value ?? '' }

  const formik = useFormik({
    initialValues,
    // Same field rules the server applies (plus the password confirmation)
    validationSchema: addUserFormSchema,
    onSubmit: async ({ confirmPassword, branch, birthDate, ...values }, helpers) => {
      const result = await callAction(() =>
        addUser({
          ...values,
          branchId: branch ? Number(branch) : null,
          birthDate: birthDate ? birthDate.format('YYYY-MM-DD') : null,
        }),
      )
      if (!result.success && result.fieldErrors) {
        result.fieldErrors = Object.fromEntries(
          Object.entries(result.fieldErrors).map(([key, message]) => [SERVER_FIELD_TO_FORM[key] ?? key, message]),
        )
      }
      if (handleResult(result, helpers)) router.push(USERS_PATH)
    },
  })

  // Shared props for the plain text inputs
  const field = (name: FieldName) => ({ size: 'sm' as const, ...fieldProps(formik, name) })
  const maxLength = (max: number) => ({ slotProps: { htmlInput: { maxLength: max } } })

  return (
    <>
      <Link
        href={USERS_PATH}
        className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
      >
        <ArrowLeft className="size-4" />
        Back to users
      </Link>
      <div className="eyebrow mt-3">Admin</div>
      <h1 className="mt-1 font-heading text-2xl font-bold tracking-tight">Add User</h1>

      <form onSubmit={formik.handleSubmit} noValidate className="mt-6 rounded-2xl bg-background p-5">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Input
            {...field('userName')}
            {...maxLength(USER_FIELD_MAX_LENGTH.userName)}
            label="User name"
            placeholder="Enter user name"
            required
            autoComplete="off"
          />
          <Input
            {...field('password')}
            {...maxLength(PASSWORD_MAX_LENGTH)}
            type="password"
            label="Password"
            placeholder="Enter password"
            required
            autoComplete="new-password"
          />
          <Input
            {...field('confirmPassword')}
            {...maxLength(PASSWORD_MAX_LENGTH)}
            type="password"
            label="Confirm password"
            placeholder="Re-enter password"
            required
            autoComplete="new-password"
          />

          <Input
            {...field('firstName')}
            {...maxLength(USER_FIELD_MAX_LENGTH.name)}
            label="First name"
            placeholder="Enter first name"
            required
          />
          <Input {...field('middleName')} {...maxLength(USER_FIELD_MAX_LENGTH.name)} label="Middle name" placeholder="Enter middle name" required />
          <Input {...field('lastName')} {...maxLength(USER_FIELD_MAX_LENGTH.name)} label="Last name" placeholder="Enter last name" required />

          <DatePicker
            {...dateFieldProps(formik, 'birthDate')}
            size="sm"
            topLabel="Birth date"
            format="DD/MM/YYYY"
            disableFuture
          />
          <Input {...field('email')} {...maxLength(USER_FIELD_MAX_LENGTH.email)} type="email" label="Email" placeholder="Enter email" />
          <Input
            {...field('mobileNo')}
            type="tel"
            label="Mobile no"
            placeholder="Enter mobile no"
            required
          />

          <Input
            {...field('officePhoneNo')}
            type="tel"
            label="Office phone no."
            placeholder="Enter office phone no."
          />
          <Input
            {...field('homePhoneNo')}
            type="tel"
            label="Home phone no."
            placeholder="Enter home phone no."
          />
          <Select {...field('branch')} label="Branch" required options={branchOptions} />

          <div className="sm:col-span-2 lg:col-span-3">
            <Input
              {...field('address')}
              {...maxLength(USER_FIELD_MAX_LENGTH.address)}
              label="Address"
              placeholder="Enter address"
              required
              multiline
              minRows={2}
            />
          </div>
        </div>

        <div className="mt-4 flex flex-col items-start gap-4">
          <InputCheckbox
            label="Is active"
            size="small"
            checked={formik.values.isActive}
            onChange={(checked) => formik.setFieldValue('isActive', checked)}
          />
          <div className="flex flex-wrap items-center gap-3">
            <Button type="submit" size="lg" disabled={formik.isSubmitting}>
              <Save />
              {formik.isSubmitting ? 'Saving…' : 'Save'}
            </Button>
            <Button type="button" size="lg" variant="outline" onClick={() => router.push(USERS_PATH)}>
              <X />
              Cancel
            </Button>
          </div>
        </div>
      </form>
    </>
  )
}

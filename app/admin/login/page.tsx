'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { IconButton, InputAdornment } from '@mui/material'
import { useFormik } from 'formik'
import { ArrowRight, Eye, EyeOff, Lock, User } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { callAction } from '@/lib/actions/action-result'
import { useActionFeedback } from '@/lib/actions/use-action-feedback'
import { fieldProps } from '@/lib/form-fields'
import { login } from '@/features/auth/auth.actions'
import { loginSchema } from '@/features/auth/login.schema'

// Between MUI's small (40px) and medium (56px) field heights
const inputSx = { '& .MuiOutlinedInput-root': { height: 48 } }

export default function AdminLoginPage() {
  const router = useRouter()
  const [showPassword, setShowPassword] = useState(false)
  const { handleResult } = useActionFeedback()

  // Already-logged-in admins are redirected to the dashboard by proxy.ts
  const formik = useFormik({
    initialValues: { userName: '', password: '' },
    // Same rules the server applies
    validationSchema: loginSchema,
    onSubmit: async (values, helpers) => {
      const result = await callAction(() => login(values))
      // The toast stays visible on the dashboard: the ToastContainer is in the shared admin layout
      if (handleResult(result, helpers)) router.replace('/admin/dashboard')
    },
  })

  return (
    <main className="flex min-h-screen items-center justify-center bg-muted px-4 py-10">
      <div className="w-full max-w-sm rounded-2xl bg-background p-8 shadow-xl">
        <div className="flex flex-col items-center text-center">
          <Image
            src="/logo.png"
            alt="Omkar Motor Driving School"
            width={198}
            height={64}
            className="h-12 w-auto"
          />
          <h1 className="mt-4 font-heading text-2xl font-bold tracking-tight">
            Admin login
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Omkar Motor Driving School
          </p>
        </div>

        <form className="mt-8 flex flex-col gap-4" onSubmit={formik.handleSubmit} noValidate>
          <Input
            {...fieldProps(formik, 'userName')}
            size="sm"
            sx={inputSx}
            placeholder="User name or email"
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            slotProps={{
              htmlInput: { maxLength: 70, 'aria-label': 'User name or email' },
              input: {
                startAdornment: (
                  <InputAdornment position="start" sx={{ mr: 1.5 }}>
                    <User className="size-4 text-muted-foreground" />
                  </InputAdornment>
                ),
              },
            }}
          />
          <Input
            {...fieldProps(formik, 'password')}
            type={showPassword ? 'text' : 'password'}
            size="sm"
            sx={inputSx}
            placeholder="Password"
            autoComplete="current-password"
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start" sx={{ mr: 1.5 }}>
                    <Lock className="size-4 text-muted-foreground" />
                  </InputAdornment>
                ),
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      edge="end"
                      size="small"
                    >
                      {showPassword ? (
                        <EyeOff className="size-4" />
                      ) : (
                        <Eye className="size-4" />
                      )}
                    </IconButton>
                  </InputAdornment>
                ),
              },
            }}
          />

          <button
            type="submit"
            disabled={formik.isSubmitting}
            className="gradient-primary mt-2 flex items-center justify-center rounded-xl px-5 py-3 font-bold text-primary-foreground disabled:opacity-60 cursor-pointer"
          >
            Sign in <ArrowRight className="ml-2 inline size-4" />
          </button>
        </form>

        <Link
          href="/"
          className="mt-6 block text-center text-sm font-semibold text-muted-foreground hover:text-foreground"
        >
          ← Back to website
        </Link>
      </div>
    </main>
  )
}

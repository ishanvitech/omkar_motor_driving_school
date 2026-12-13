import * as yup from 'yup'
import { requiredText } from '@/lib/validation'

// Shared by the login form (client) and the login action (server)

export const loginSchema = yup.object({
  // usermaster.UserName (VARCHAR 50) or usermaster.Email (VARCHAR 70)
  userName: requiredText('User name or email').max(70, 'User name or email is too long.'),
  // Not trimmed: spaces can be part of a password
  password: yup.string().required('Password is required.').max(200, 'Password is too long.'),
})

export type LoginInput = yup.InferType<typeof loginSchema>

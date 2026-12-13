'use server'

import { actionSuccess, type ActionResult } from '@/lib/actions/action-result'
import { runAction } from '@/lib/actions/run-action'
import { createUserSchema } from './user.schema'
import { createUser } from './user.service'
import type { User } from './user.types'

// Server Actions for users — called from the admin pages.

export async function addUser(input: unknown): Promise<ActionResult<User>> {
  return runAction(input, { name: 'user.create', schema: createUserSchema }, async (values) => {
    const user = await createUser(values)
    return actionSuccess(`User "${user.userName}" added successfully.`, user)
  })
}

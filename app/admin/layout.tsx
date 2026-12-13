'use client'

import { useState } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { toast, ToastContainer } from 'react-toastify'
import { useIdleLogout } from '@/lib/auth/use-idle-logout'
import { SESSION_IDLE_MINUTES } from '@/lib/auth/session-config'
import { ConfirmProvider } from '@/components/ui/confirm-dialog'
import { Header } from './_components/header'
import { Sidebar } from './_components/sidebar'
import { logout } from '@/features/auth/auth.actions'

// Access to the admin pages is enforced by proxy.ts using the session cookie
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const pathname = usePathname()
  const [collapsed, setCollapsed] = useState(false)
  // The login page renders on its own, without the sidebar/header shell
  const isLogin = pathname === '/admin/login'
  // So do the printable vehicle and student forms and the receipts, which open in their own window
  const isBare =
    isLogin ||
    pathname.startsWith('/admin/vehicleMaster/forms/') ||
    pathname.startsWith('/admin/studentRegistration/forms/') ||
    pathname.startsWith('/admin/receiptFromStudent/print/') ||
    pathname.startsWith('/admin/receiptFromVehicle/print/')

  async function handleLogout() {
    // Go to the login page even if the request fails; the cookie expires on its own
    await logout().catch(() => {})
    router.replace('/admin/login')
  }

  // Log out after SESSION_IDLE_MINUTES without activity
  useIdleLogout(!isLogin, () => {
    toast.info(`You were logged out after ${SESSION_IDLE_MINUTES} minutes of inactivity.`, { toastId: 'idle-logout' })
    void handleLogout()
  })

  const content = isBare ? (
    children
  ) : (
    // Exactly the screen's height: only <main> scrolls, so the sidebar and header stay in place
    <div className="flex h-screen overflow-hidden bg-muted">
      <Sidebar collapsed={collapsed} />

      {/* min-w-0: lets this column shrink to the screen, so a wide table scrolls inside itself
          instead of widening the whole page */}
      <div className="flex min-w-0 flex-1 flex-col">
        <Header
          collapsed={collapsed}
          onToggleCollapse={() => setCollapsed((c) => !c)}
          onLogout={handleLogout}
        />

        <main className="min-w-0 flex-1 overflow-y-auto py-4 px-5">{children}</main>
      </div>
    </div>
  )

  return (
    // Global confirm popup for every admin page: useConfirm() from '@/components/ui/confirm-dialog'
    <ConfirmProvider>
      {content}
      {/* Same position in both branches, so a toast survives the switch between login and the admin shell */}
      <ToastContainer position="top-right" autoClose={4000} newestOnTop closeOnClick pauseOnHover theme="colored" />
    </ConfirmProvider>
  )
}

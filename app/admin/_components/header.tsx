'use client'

import { ChevronLeft, ChevronRight, LogOut } from 'lucide-react'

export function Header({
  collapsed,
  onToggleCollapse,
  onLogout,
}: {
  collapsed: boolean
  onToggleCollapse: () => void
  onLogout: () => void
}) {
  return (
    <header className="flex items-center justify-between px-5 py-3 pb-0">
      <button
        onClick={onToggleCollapse}
        aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        className="grid size-6 place-items-center rounded-full text-foreground bg-white 
        transition-colors hover:shadow-none cursor-pointer shadow-lg"
      >
        {collapsed ? (
          <ChevronRight className="size-4" />
        ) : (
          <ChevronLeft className="size-4" />
        )}
      </button>

      <button
        onClick={onLogout}
        className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold 
        text-muted-foreground transition-colors hover:bg-muted hover:text-foreground cursor-pointer"
      >
        <LogOut className="size-4" />
        Logout
      </button>
    </header>
  )
}

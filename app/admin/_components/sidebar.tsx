'use client'

import { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  ChevronDown,
  CircleAlert,
  ClipboardList,
  Coins,
  FileText,
  LayoutDashboard,
  Receipt,
  Search,
  Settings,
  UserPlus,
  Wallet,
  type LucideIcon,
} from 'lucide-react'

type NavItem = {
  label: string
  /** Leave unset until the page exists; the item then renders as a plain label */
  href?: string
}

type NavGroup = {
  label: string
  icon: LucideIcon
  items: NavItem[]
}

const navGroups: NavGroup[] = [
  {
    label: 'Master',
    icon: UserPlus,
    items: [
      { label: 'Student Registration', href: '/admin/studentRegistration' },
      { label: 'Vehicle', href: '/admin/vehicleMaster' },
    ],
  },
  {
    label: 'Search',
    icon: Search,
    items: [
      { label: 'Student', href: '/admin/searchStudent' },
      { label: 'Vehicle', href: '/admin/searchVehicle' },
    ],
  },
  {
    label: 'Daily Work',
    icon: ClipboardList,
    items: [{ label: 'Vehicle daily work', href: '/admin/vehicleDailyWork' }],
  },
  {
    label: 'Cash',
    icon: Wallet,
    items: [
      { label: 'School expenses', href: '/admin/schoolExpenses' },
      { label: 'Received cash', href: '/admin/receivedCash' },
    ],
  },
  {
    label: 'Daily Collection',
    icon: Coins,
    items: [
      { label: 'Licence entry', href: '/admin/licenceEntry' },
      { label: 'Vehicle entry', href: '/admin/vehicleEntry' },
    ],
  },
  {
    label: 'Issues',
    icon: CircleAlert,
    items: [
      { label: 'Licence issue', href: '/admin/licenceIssue' },
      { label: 'Vehicle issue', href: '/admin/vehicleIssue' },
    ],
  },
  {
    label: 'Report',
    icon: FileText,
    items: [
      { label: 'Vehicle insurance expiry', href: '/admin/vehicleInsuranceExpiryReport' },
      { label: 'Vehicle fitness expiry', href: '/admin/vehicleFitnessExpiryReport' },
      { label: 'Vehicle tax expiry', href: '/admin/vehicleTaxExpiryReport' },
      { label: 'Vehicle PUC expiry', href: '/admin/vehiclePucExpiryReport' },
      { label: 'Student daily work', href: '/admin/studentDailyWorkReport' },
      {
        label: 'Branchwise student daily work',
        href: '/admin/branchwiseStudentDailyWorkReport',
      },
      { label: 'Vehicle daily work', href: '/admin/vehicleDailyWorkReport' },
      {
        label: 'Branchwise vehicle daily work',
        href: '/admin/branchwiseVehicleDailyWorkReport',
      },
      { label: 'LLR expiry report', href: '/admin/llrExpiryReport' },
      { label: 'Permanent licence expiry report', href: '/admin/permanentLicenceExpiryReport' },
      { label: 'Expense report', href: '/admin/expenseReport' },
      { label: 'Branchwise expense report', href: '/admin/branchwiseExpenseReport' },
      { label: 'Income report', href: '/admin/incomeReport' },
    ],
  },
  {
    label: 'Receipt',
    icon: Receipt,
    items: [
      { label: 'Receipt from student', href: '/admin/receiptFromStudent' },
      { label: 'Receipt from vehicle', href: '/admin/receiptFromVehicle' },
    ],
  },
  {
    label: 'Admin',
    icon: Settings,
    items: [
      { label: 'Branches', href: '/admin/addBranch' },
      { label: 'Users', href: '/admin/addUser' },
      { label: 'Types of work', href: '/admin/addTypeOfWork' },
      { label: 'Classes', href: '/admin/addClass' },
      { label: 'Documents', href: '/admin/addDocument' },
      { label: 'Body types', href: '/admin/addBodyType' },
      { label: 'Makes', href: '/admin/addMake' },
      { label: 'Models', href: '/admin/addModel' },
      { label: 'Insurance companies', href: '/admin/addInsuranceCompany' },
    ],
  },
]

const itemClass =
  'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors'

export function Sidebar({ collapsed }: { collapsed: boolean }) {
  const pathname = usePathname()
  // A page's own sub-pages count as it too: /admin/vehicleMaster/add highlights "Vehicle"
  const isCurrent = (href: string) => pathname === href || pathname.startsWith(`${href}/`)
  // Only one group is open at a time. Start with the current page's group, falling back to the first
  const [openGroup, setOpenGroup] = useState<string | null>(() => {
    const active = navGroups.find((group) => group.items.some((item) => item.href && isCurrent(item.href)))
    return (active ?? navGroups[0]).label
  })
  const onDashboard = pathname === '/admin/dashboard'

  return (
    <aside
      className={`flex h-screen shrink-0 flex-col bg-white transition-[width] duration-300 ease-in-out ${collapsed ? 'w-16' : 'w-64'
        }`}
    >
      <div className={`relative shrink-0 ${collapsed ? 'h-16' : ''}`}>
        <Image
          src="/logo.png"
          alt="Omkar Motor Driving School"
          width={120}
          height={40}
          className="object-contain p-4 pb-3"
        />
      </div>

      <nav className="flex flex-1 flex-col gap-1 overflow-y-auto py-4 px-3">
        <Link
          href="/admin/dashboard"
          title={collapsed ? 'Dashboard' : undefined}
          className={`flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors ${onDashboard
              ? 'bg-primary text-primary-foreground'
              : 'text-foreground hover:bg-muted'
            } ${collapsed ? 'justify-center' : ''}`}
        >
          <LayoutDashboard className="size-5 shrink-0" />
          {!collapsed && <span>Dashboard</span>}
        </Link>

        {navGroups.map((group) => {
          const open = openGroup === group.label

          return (
            <div key={group.label} className="flex flex-col gap-1">
              <button
                type="button"
                onClick={() => setOpenGroup(open ? null : group.label)}
                aria-expanded={open}
                title={collapsed ? group.label : undefined}
                className={`flex cursor-pointer items-center rounded-xl px-3 py-2.5 text-sm font-semibold text-foreground transition-colors hover:bg-muted ${collapsed ? 'justify-center' : 'justify-between'
                  }`}
              >
                <span className="flex items-center gap-3">
                  <group.icon className="size-5 shrink-0" />
                  {!collapsed && <span>{group.label}</span>}
                </span>
                {!collapsed && (
                  <ChevronDown
                    className={`size-4 shrink-0 transition-transform ${open ? 'rotate-180' : ''}`}
                  />
                )}
              </button>

              {!collapsed && open && (
                <div className="ml-4 flex flex-col gap-1 border-l border-border pl-2">
                  {group.items.map((item) =>
                    item.href ? (
                      <Link
                        key={item.label}
                        href={item.href}
                        className={`${itemClass} cursor-pointer ${isCurrent(item.href)
                            ? 'bg-primary text-primary-foreground'
                            : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                          }`}
                      >
                        {item.label}
                      </Link>
                    ) : (
                      <span key={item.label} className={`${itemClass} text-muted-foreground`}>
                        {item.label}
                      </span>
                    ),
                  )}
                </div>
              )}
            </div>
          )
        })}
      </nav>
    </aside>
  )
}

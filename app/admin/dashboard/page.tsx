import dayjs from 'dayjs'
import { Car, IndianRupee, UserPlus, Users } from 'lucide-react'
import { connection } from 'next/server'
import { getDashboardSummary } from '@/features/dashboard/dashboard.service'
import type { DashboardSummary } from '@/features/dashboard/dashboard.types'

const formatNumber = (value: number) => value.toLocaleString('en-IN')

export default async function DashboardPage() {
  // Read on every request, not once at build time
  await connection()

  // If the figures can't be loaded the page still renders, so the rest of the admin stays reachable
  let summary: DashboardSummary | null = null
  try {
    summary = await getDashboardSummary()
  } catch (error) {
    console.error('[dashboard.getDashboardSummary]', error)
  }

  const stats = [
    { label: 'Total students', value: summary?.totalStudents, icon: Users },
    { label: 'Total vehicles', value: summary?.totalVehicles, icon: Car },
    { label: 'Students enrolled this month', value: summary?.studentsThisMonth, icon: UserPlus },
    { label: 'Amount received this month (₹)', value: summary?.receivedThisMonth, icon: IndianRupee },
  ]
  const students = summary?.recentStudents ?? []

  return (
    <>
      <div className="eyebrow">Overview</div>
      <h1 className="mt-1 font-heading text-2xl font-bold tracking-tight">Dashboard</h1>

      <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.label} className="rounded-2xl bg-background p-5">
            <div className="gradient-primary grid size-10 place-items-center rounded-xl text-white">
              <stat.icon className="size-5" />
            </div>
            <p className="mt-4 font-heading text-3xl font-bold">
              {stat.value === undefined ? '–' : formatNumber(stat.value)}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">{stat.label}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 overflow-hidden rounded-2xl bg-background">
        <div className="border-b border-border p-5">
          <h2 className="font-heading text-lg font-bold">Recent students</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-border text-muted-foreground">
                <th className="px-5 py-3 font-semibold">Inward ID</th>
                <th className="px-5 py-3 font-semibold">Name</th>
                <th className="px-5 py-3 font-semibold">Mobile no.</th>
                <th className="px-5 py-3 font-semibold">Class</th>
                <th className="px-5 py-3 font-semibold">Date of enrollment</th>
              </tr>
            </thead>
            <tbody>
              {students.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-5 py-6 text-center text-muted-foreground">
                    {summary ? 'No students registered yet.' : 'Could not load the dashboard. Please reload the page.'}
                  </td>
                </tr>
              )}
              {students.map((student) => (
                <tr key={student.studentId} className="border-b border-border last:border-0">
                  <td className="px-5 py-3 text-muted-foreground">{student.inwardId}</td>
                  <td className="px-5 py-3 font-semibold">{student.fullName}</td>
                  <td className="px-5 py-3 text-muted-foreground">{student.mobileNo}</td>
                  <td className="px-5 py-3 text-muted-foreground">{student.vehicleClass}</td>
                  <td className="px-5 py-3 text-muted-foreground">
                    {student.enrollmentDate ? dayjs(student.enrollmentDate).format('DD/MM/YYYY') : ''}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  )
}

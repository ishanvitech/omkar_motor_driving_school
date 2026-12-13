import 'server-only'
import dayjs from 'dayjs'
import { listStudents } from '@/features/student/student.service'
import { findDashboardCounts } from './dashboard.repository'
import type { DashboardSummary } from './dashboard.types'

const RECENT_STUDENTS = 10

export async function getDashboardSummary(): Promise<DashboardSummary> {
  const monthStart = dayjs().startOf('month')
  const [counts, students] = await Promise.all([
    findDashboardCounts(monthStart.format('YYYY-MM-DD'), monthStart.add(1, 'month').format('YYYY-MM-DD')),
    listStudents('', 0, RECENT_STUDENTS),
  ])

  return {
    totalStudents: students.total,
    totalVehicles: Number(counts?.totalVehicles ?? 0),
    studentsThisMonth: Number(counts?.studentsInPeriod ?? 0),
    receivedThisMonth: Number(counts?.receivedInPeriod ?? 0),
    recentStudents: students.rows,
  }
}

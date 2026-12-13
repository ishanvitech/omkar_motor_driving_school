import type { StudentListRow } from '@/features/student/student.types'

export interface DashboardSummary {
  totalStudents: number
  totalVehicles: number
  /** Students whose enrollment date is in the current month */
  studentsThisMonth: number
  /** Payments from students, vehicles and other parties received in the current month */
  receivedThisMonth: number
  /** The newest students first */
  recentStudents: StudentListRow[]
}

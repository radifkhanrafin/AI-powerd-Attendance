'use client'

import { useAuth } from '@/lib/auth/context'
import { useEffect, useState } from 'react'
import AdminDashboard from '@/components/admin/dashboard'
import TeacherDashboard from '@/components/teacher/dashboard'
import StudentDashboard from '@/components/student/dashboard'

export default function DashboardPage() {
  const { user } = useAuth()
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    setIsLoading(false)
  }, [])

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    )
  }

  if (!user) return null
console.log(user)
  switch (user.role) {
    case 'admin':
      return <AdminDashboard />
    case 'teacher':
      return <TeacherDashboard />
    case 'student':
      return <StudentDashboard />
    default:
      return <div>Invalid role</div>
  }
}

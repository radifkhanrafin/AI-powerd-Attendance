'use client'

import { useAuth } from '@/lib/auth/context'
import { useEffect, useState } from 'react'
import AdminDashboard from '@/components/admin/dashboard'
import TeacherDashboard from '@/components/teacher/dashboard'
import StudentDashboard from '@/components/student/dashboard'
import LoadingSpinner from '@/components/common/loading-spinner'

export default function DashboardPage() {
  const { user } = useAuth()
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    setIsLoading(false)
  }, [])

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <LoadingSpinner />
      </div>
    )
  }

  if (!user) return null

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

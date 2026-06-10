'use client'

import { useEffect, useState } from 'react'
import { useAuth } from '@/lib/auth/context'
import Link from 'next/link'

interface Stats {
  totalStudents: number
  totalTeachers: number
  totalCourses: number
  totalSessions: number
}

export default function AdminDashboard() {
  const { authToken } = useAuth()
  const [stats, setStats] = useState<Stats>({
    totalStudents: 0,
    totalTeachers: 0,
    totalCourses: 0,
    totalSessions: 0,
  })
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchStats = async () => {
      try {
        if (!authToken) return

        const [studentsRes, teachersRes, coursesRes, attendanceRes] = await Promise.all([
          fetch('/api/students', {
            headers: { Authorization: `Bearer ${authToken}` },
          }),
          fetch('/api/teachers', {
            headers: { Authorization: `Bearer ${authToken}` },
          }),
          fetch('/api/courses', {
            headers: { Authorization: `Bearer ${authToken}` },
          }),
          fetch('/api/attendance', {
            headers: { Authorization: `Bearer ${authToken}` },
          }),
        ])

        const students = studentsRes.ok ? (await studentsRes.json()) || [] : []
        const teachers = teachersRes.ok ? (await teachersRes.json()) || [] : []
        const courses = coursesRes.ok ? (await coursesRes.json()) || [] : []
        const sessions = attendanceRes.ok ? (await attendanceRes.json()) || [] : []

        if (!studentsRes.ok || !teachersRes.ok || !coursesRes.ok || !attendanceRes.ok) {
          console.error('One or more dashboard API calls failed:', {
            students: studentsRes.status,
            teachers: teachersRes.status,
            courses: coursesRes.status,
            attendance: attendanceRes.status,
          })
        }

        setStats({
          totalStudents: Array.isArray(students) ? students.length : 0,
          totalTeachers: Array.isArray(teachers) ? teachers.length : 0,
          totalCourses: Array.isArray(courses) ? courses.length : 0,
          totalSessions: Array.isArray(sessions) ? sessions.length : 0,
        })
      } catch (error) {
        console.error('Error fetching stats:', error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchStats()
  }, [authToken])

  const statCards = [
    { label: 'Total Students', value: stats.totalStudents, color: 'bg-blue-500' },
    { label: 'Total Teachers', value: stats.totalTeachers, color: 'bg-green-500' },
    { label: 'Total Courses', value: stats.totalCourses, color: 'bg-purple-500' },
    { label: 'Attendance Sessions', value: stats.totalSessions, color: 'bg-orange-500' },
  ]

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Admin Dashboard</h1>
        <p className="text-gray-600">Overview of your attendance system</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((card) => (
          <div key={card.label} className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm mb-1">{card.label}</p>
                <p className="text-3xl font-bold text-gray-900">
                  {isLoading ? '-' : card.value}
                </p>
              </div>
              <div className={`${card.color} rounded-full p-3 text-white`}>
                <svg
                  className="w-6 h-6"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 4.354a4 4 0 110 5.292m0 0H7.464M12 9.646v4.646m0-13.292A20.087 20.087 0 0112 2c11.046 0 20 8.954 20 20S23.046 42 12 42 2 33.046 2 22 10.954 2 12 2z"
                  />
                </svg>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
          <div className="space-y-3">
            <Link
              href="/dashboard/students"
              className="block w-full px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition text-center"
            >
              Manage Students
            </Link>
            <Link
              href="/dashboard/teachers"
              className="block w-full px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition text-center"
            >
              Manage Teachers
            </Link>
            <Link
              href="/dashboard/courses"
              className="block w-full px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition text-center"
            >
              Manage Courses
            </Link>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">System Status</h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-green-50 rounded">
              <span className="text-green-900">Database Connection</span>
              <span className="text-green-600 font-semibold">Connected</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-green-50 rounded">
              <span className="text-green-900">API Status</span>
              <span className="text-green-600 font-semibold">Operational</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-green-50 rounded">
              <span className="text-green-900">Face Recognition</span>
              <span className="text-yellow-600 font-semibold">Pending Configuration</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

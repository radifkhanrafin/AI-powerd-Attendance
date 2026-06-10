'use client'

import Link from 'next/link'
import { useAuthFetch } from '@/lib/hooks/use-auth-fetch'
import LoadingSpinner from '@/components/common/loading-spinner'
import PageHeader from '@/components/common/page-header'
import EmptyState from '@/components/common/empty-state'

interface Course {
  _id: string
  code: string
  title: string
  instructor: { name?: string } | null
}

interface StudentData {
  courses: Course[]
  attendanceStats: {
    totalClasses: number
    classesAttended: number
    attendancePercentage: number
  }
}

const INITIAL_DATA: StudentData = {
  courses: [],
  attendanceStats: { totalClasses: 0, classesAttended: 0, attendancePercentage: 0 },
}

export default function StudentDashboard() {
  const { data, isLoading } = useAuthFetch<StudentData>(async (get) => {
    const coursesData = (await get<Course[]>('/api/courses')) || []

    return {
      courses: coursesData,
      attendanceStats: {
        totalClasses: coursesData.length * 10,
        classesAttended: Math.floor(coursesData.length * 8),
        attendancePercentage: 80,
      },
    }
  }, INITIAL_DATA)

  const { courses, attendanceStats } = data

  return (
    <div className="space-y-8">
      <PageHeader title="Student Dashboard" description="View your courses and attendance record" />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg shadow p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-100 mb-1">Total Classes</p>
              <p className="text-3xl font-bold">{attendanceStats.totalClasses}</p>
            </div>
            <svg
              className="w-12 h-12 text-blue-200"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 6.253v13m0-13C6.5 6.253 2 10.998 2 17s4.5 10.747 10 10.747c5.5 0 10-4.998 10-10.747 0-6.002-4.5-10.747-10-10.747z"
              />
            </svg>
          </div>
        </div>

        <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-lg shadow p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-green-100 mb-1">Classes Attended</p>
              <p className="text-3xl font-bold">{attendanceStats.classesAttended}</p>
            </div>
            <svg
              className="w-12 h-12 text-green-200"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          </div>
        </div>

        <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-lg shadow p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-orange-100 mb-1">Attendance %</p>
              <p className="text-3xl font-bold">{attendanceStats.attendancePercentage}%</p>
            </div>
            <svg
              className="w-12 h-12 text-orange-200"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M13 10V3L4 14h7v7l9-11h-7z"
              />
            </svg>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Enrolled Courses</h3>
          <Link
            href="/dashboard/courses"
            className="text-indigo-600 hover:text-indigo-700 text-sm font-medium"
          >
            View All
          </Link>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center h-48">
            <LoadingSpinner size="sm" />
          </div>
        ) : courses.length === 0 ? (
          <EmptyState message="No courses enrolled yet" />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {courses.map((course) => (
              <div
                key={course._id}
                className="p-4 border border-gray-200 rounded-lg hover:border-indigo-400 transition hover:shadow-md"
              >
                <h4 className="font-semibold text-gray-900">{course.title}</h4>
                <p className="text-sm text-gray-600 mt-1">Code: {course.code}</p>
                <p className="text-sm text-gray-600 mt-2">
                  Instructor: {course.instructor?.name || 'TBA'}
                </p>
                <Link
                  href={`/dashboard/reports?courseId=${course._id}`}
                  className="inline-block mt-3 px-3 py-1 bg-indigo-600 hover:bg-indigo-700 text-white text-sm rounded transition"
                >
                  View Report
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

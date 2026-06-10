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
  students: unknown[]
}

interface AttendanceSession {
  _id: string
  sessionName: string
  date: string
  status: string
  course: unknown
}

interface TeacherData {
  courses: Course[]
  sessions: AttendanceSession[]
}

const INITIAL_DATA: TeacherData = { courses: [], sessions: [] }

export default function TeacherDashboard() {
  const { data, isLoading } = useAuthFetch<TeacherData>(async (get) => {
    const [coursesData, sessionsData] = await Promise.all([
      get<Course[]>('/api/courses'),
      get<AttendanceSession[]>('/api/attendance'),
    ])

    return {
      courses: coursesData || [],
      sessions: (sessionsData || []).slice(0, 5),
    }
  }, INITIAL_DATA)

  const { courses, sessions } = data

  return (
    <div className="space-y-8">
      <PageHeader title="Teacher Dashboard" description="Manage your courses and attendance" />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Your Courses</h3>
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
              <EmptyState message="No courses assigned yet" />
            ) : (
              <div className="space-y-3">
                {courses.map((course) => (
                  <div
                    key={course._id}
                    className="p-4 border border-gray-200 rounded-lg hover:border-indigo-400 transition"
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="font-semibold text-gray-900">{course.title}</h4>
                        <p className="text-sm text-gray-600">Code: {course.code}</p>
                        <p className="text-sm text-gray-600 mt-1">
                          {course.students.length} students enrolled
                        </p>
                      </div>
                      <Link
                        href={`/dashboard/attendance?courseId=${course._id}`}
                        className="px-3 py-1 bg-indigo-600 hover:bg-indigo-700 text-white text-sm rounded transition"
                      >
                        Start Session
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Sessions</h3>
          {isLoading ? (
            <div className="flex items-center justify-center h-48">
              <LoadingSpinner size="sm" />
            </div>
          ) : sessions.length === 0 ? (
            <EmptyState message="No sessions yet" />
          ) : (
            <div className="space-y-3">
              {sessions.map((session) => (
                <div
                  key={session._id}
                  className="p-3 bg-gray-50 rounded-lg border border-gray-200"
                >
                  <p className="font-medium text-gray-900 text-sm">{session.sessionName}</p>
                  <p className="text-xs text-gray-600 mt-1">
                    {new Date(session.date).toLocaleDateString()}
                  </p>
                  <div className="mt-2">
                    <span
                      className={`inline-block px-2 py-1 text-xs font-semibold rounded ${
                        session.status === 'in_progress'
                          ? 'bg-yellow-100 text-yellow-800'
                          : 'bg-green-100 text-green-800'
                      }`}
                    >
                      {session.status === 'in_progress' ? 'In Progress' : 'Completed'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

'use client'

import { useEffect, useState } from 'react'
import { useAuth } from '@/lib/auth/context'
import { useSearchParams } from 'next/navigation'
import toast from 'react-hot-toast'

interface AttendanceSession {
  _id: string
  sessionName: string
  date: string
  status: string
  course: {
    code: string
    title: string
  }
  attendanceRecords: any[]
}

export default function AttendancePage() {
  const { authToken, user } = useAuth()
  const searchParams = useSearchParams()
  const courseId = searchParams.get('courseId')
  const [sessions, setSessions] = useState<AttendanceSession[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState({
    courseId: courseId || '',
    sessionName: '',
    date: new Date().toISOString().split('T')[0],
  })

  useEffect(() => {
    const fetchSessions = async () => {
      try {
        if (!authToken) return

        let url = '/api/attendance'
        if (courseId) url += `?courseId=${courseId}`

        const response = await fetch(url, {
          headers: { Authorization: `Bearer ${authToken}` },
        })

        if (!response.ok) throw new Error('Failed to fetch sessions')

        const data = await response.json()
        setSessions(data)
      } catch (error) {
        toast.error('Error fetching sessions')
      } finally {
        setIsLoading(false)
      }
    }

    fetchSessions()
  }, [authToken, courseId])

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleCreateSession = async (e: React.FormEvent) => {
    e.preventDefault()

    if (user?.role !== 'teacher') {
      toast.error('Only teachers can create attendance sessions')
      return
    }

    try {
      if (!authToken) return

      const response = await fetch('/api/attendance', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify(formData),
      })

      if (!response.ok) throw new Error('Failed to create session')

      const newSession = await response.json()
      setSessions((prev) => [newSession, ...prev])
      setFormData({ courseId: courseId || '', sessionName: '', date: new Date().toISOString().split('T')[0] })
      setShowForm(false)
      toast.success('Session created successfully!')
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Error creating session')
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Attendance Management</h1>
          <p className="text-gray-600 mt-1">Manage attendance sessions and records</p>
        </div>
        {user?.role === 'teacher' && (
          <button
            onClick={() => setShowForm(!showForm)}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition"
          >
            {showForm ? 'Cancel' : 'Create Session'}
          </button>
        )}
      </div>

      {showForm && user?.role === 'teacher' && (
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Create Attendance Session</h3>
          <form onSubmit={handleCreateSession} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Session Name</label>
              <input
                type="text"
                name="sessionName"
                placeholder="Lecture 1, Lab Session, etc."
                value={formData.sessionName}
                onChange={handleInputChange}
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Date</label>
              <input
                type="date"
                name="date"
                value={formData.date}
                onChange={handleInputChange}
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <button
              type="submit"
              className="w-full px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition"
            >
              Create Session
            </button>
          </form>
        </div>
      )}

      <div className="space-y-4">
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
          </div>
        ) : sessions.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-lg">
            <p className="text-gray-600">No sessions found</p>
          </div>
        ) : (
          sessions.map((session) => (
            <div key={session._id} className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">{session.sessionName}</h3>
                  <p className="text-sm text-gray-600">
                    {session.course.code} - {session.course.title}
                  </p>
                  <p className="text-sm text-gray-600 mt-1">
                    {new Date(session.date).toLocaleDateString()}
                  </p>
                </div>
                <span
                  className={`px-3 py-1 rounded-full text-sm font-semibold ${
                    session.status === 'in_progress'
                      ? 'bg-yellow-100 text-yellow-800'
                      : 'bg-green-100 text-green-800'
                  }`}
                >
                  {session.status === 'in_progress' ? 'In Progress' : 'Completed'}
                </span>
              </div>

              <div className="bg-gray-50 rounded p-4 mb-4">
                <p className="text-sm font-medium text-gray-900 mb-2">
                  Attendance: {session.attendanceRecords.filter((r: any) => r.isPresent).length}/{' '}
                  {session.attendanceRecords.length}
                </p>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-green-600 h-2 rounded-full"
                    style={{
                      width:
                        session.attendanceRecords.length > 0
                          ? `${((session.attendanceRecords.filter((r: any) => r.isPresent).length /
                              session.attendanceRecords.length) *
                              100).toFixed(0)}%`
                          : '0%',
                    }}
                  />
                </div>
              </div>

              {user?.role === 'teacher' && session.status === 'in_progress' && (
                <button className="w-full px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition">
                  Mark Attendance
                </button>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  )
}
